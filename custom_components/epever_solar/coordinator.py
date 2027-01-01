"""Polling, connection diagnostics, persistent energy and mode control."""

from __future__ import annotations

import asyncio
from collections import deque
from datetime import datetime, timezone
import logging
from time import monotonic
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .const import CONF_HOST, CONF_PORT, CONF_UNIT_ID, DOMAIN, MODE_OPTIONS, SCAN_INTERVAL
from .modbus import read_snapshot, write_mode
from .telemetry import ConnectionHealth, EnergyTracker, FRESH_SECONDS, MAX_FAILURES

_LOGGER = logging.getLogger(__name__)
SAVE_INTERVAL = 60
REGISTER_LOG_INTERVAL = 300


class EpeverSolarCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Serialize polls and verified writes; retain two temporary failed polls."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        super().__init__(
            hass, _LOGGER, name=DOMAIN, config_entry=entry, update_interval=SCAN_INTERVAL
        )
        self.entry = entry
        self.host = entry.data[CONF_HOST]
        self.port = entry.data[CONF_PORT]
        self.unit_id = entry.data[CONF_UNIT_ID]
        self._modbus_lock = asyncio.Lock()
        self.health = ConnectionHealth()
        self.energy = EnergyTracker()
        self._store = Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.energy")
        self._last_save = 0.0
        self._energy_ready = False
        self._cancel_stale_timer = None
        self.register_log = deque(maxlen=288)
        self._last_register_log = None

    async def _async_setup(self) -> None:
        """Restore energy totals without reusing pre-restart instantaneous power."""
        await super()._async_setup()
        try:
            self.energy = EnergyTracker(await self._store.async_load())
            self.energy.gap()
        except Exception:
            _LOGGER.exception("Could not restore Epever energy accounting")
        self._energy_ready = True

    @property
    def data_fresh(self) -> bool:
        return self.health.fresh(monotonic())

    @property
    def connection_status(self) -> str:
        return self.health.status(monotonic())

    @callback
    def _mark_stale(self, _now) -> None:
        self._cancel_stale_timer = None
        if not self.data_fresh:
            self.async_update_listeners()

    @callback
    def _schedule_freshness_timeout(self) -> None:
        if self._cancel_stale_timer:
            self._cancel_stale_timer()
        self._cancel_stale_timer = async_call_later(
            self.hass, FRESH_SECONDS + 0.1, self._mark_stale
        )

    async def _save_energy(self, force=False) -> None:
        if not self._energy_ready or (not force and monotonic() - self._last_save < SAVE_INTERVAL):
            return
        self._last_save = monotonic()
        try:
            await self._store.async_save(self.energy.dump())
        except Exception:
            _LOGGER.exception("Could not save Epever energy accounting")

    async def _async_update_data(self) -> dict[str, Any]:
        async with self._modbus_lock:
            started = monotonic()
            try:
                data = await self.hass.async_add_executor_job(
                    read_snapshot, self.host, self.port, self.unit_id
                )
                if not data or not data.get("registers"):
                    raise ConnectionError("Empty inverter response")
            except Exception as err:
                # Do not use potentially stale instantaneous power to fill
                # the missed interval or allow configuration writes.
                self.health.failure(type(err).__name__)
                self.energy.gap()
                if self.data is not None and self.health.failures < MAX_FAILURES:
                    _LOGGER.debug("Epever poll failed (%s/%s); keeping last snapshot: %s",
                                  self.health.failures, MAX_FAILURES, err)
                    return self.data
                # HA suppresses repeated error-state notifications. Keep
                # diagnostic counters updated even after entities go offline.
                if not self.last_update_success:
                    self.async_update_listeners()
                raise UpdateFailed(f"Could not read the Epever inverter: {err}") from err

            received = monotonic()
            now = datetime.now(timezone.utc)
            self.health.success(now, received, (received - started) * 1000)
            self._schedule_freshness_timeout()
            self.energy.update(dt_util.as_local(now), data["registers"])
            if self._last_register_log is None or received - self._last_register_log >= REGISTER_LOG_INTERVAL:
                self.register_log.append({"time": now.isoformat(), "registers": dict(data["registers"])})
                self._last_register_log = received
            await self._save_energy()
            return data

    async def async_set_mode(self, field: str, option: str) -> None:
        """Apply an existing selector only against fresh inverter data."""
        if field not in MODE_OPTIONS or option not in MODE_OPTIONS[field]:
            raise ValueError("Unsupported Epever mode")
        try:
            async with self._modbus_lock:
                if not self.data_fresh:
                    raise HomeAssistantError("Inverter data is stale; wait for reconnection")
                await self.hass.async_add_executor_job(
                    write_mode, self.host, self.port, self.unit_id, field,
                    MODE_OPTIONS[field][option]
                )
        except Exception as err:
            raise HomeAssistantError(f"Could not change {field}: {err}") from err
        await self.async_request_refresh()

    async def async_shutdown(self) -> None:
        await super().async_shutdown()
        async with self._modbus_lock:
            if self._cancel_stale_timer:
                self._cancel_stale_timer()
                self._cancel_stale_timer = None
            await self._save_energy(force=True)

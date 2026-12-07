"""Polling and mode control for an Epever Solar device."""

from __future__ import annotations

import asyncio
import logging
from datetime import timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import CONF_HOST, CONF_PORT, CONF_UNIT_ID, DOMAIN, MODE_OPTIONS, SCAN_INTERVAL
from .modbus import read_snapshot, write_mode

_LOGGER = logging.getLogger(__name__)


class EpeverSolarCoordinator(DataUpdateCoordinator[dict[str, Any]]):
    """Fetch measurements and serialize polling with setting changes."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        super().__init__(
            hass,
            _LOGGER,
            name=DOMAIN,
            config_entry=entry,
            update_interval=SCAN_INTERVAL,
        )
        self.entry = entry
        self.host = entry.data[CONF_HOST]
        self.port = entry.data[CONF_PORT]
        self.unit_id = entry.data[CONF_UNIT_ID]
        self._modbus_lock = asyncio.Lock()

    async def _async_update_data(self) -> dict[str, Any]:
        try:
            async with self._modbus_lock:
                return await self.hass.async_add_executor_job(
                    read_snapshot, self.host, self.port, self.unit_id
                )
        except Exception as err:
            raise UpdateFailed(f"Could not read the Epever inverter: {err}") from err

    async def async_set_mode(self, field: str, option: str) -> None:
        """Apply a selected mode and refresh its displayed state."""
        if field not in MODE_OPTIONS or option not in MODE_OPTIONS[field]:
            raise ValueError("Unsupported Epever mode")
        try:
            async with self._modbus_lock:
                await self.hass.async_add_executor_job(
                    write_mode,
                    self.host,
                    self.port,
                    self.unit_id,
                    field,
                    MODE_OPTIONS[field][option],
                )
        except Exception as err:
            raise HomeAssistantError(f"Could not change {field}: {err}") from err
        await self.async_request_refresh()

"""Writable Solar Guardian mode selectors."""

from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import CONF_HOST, CONF_NAME, DOMAIN, MODE_FIELDS, MODE_NAMES, MODE_OPTIONS
from .coordinator import EpeverSolarCoordinator


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Add selectors for charging, discharging, and battery control."""
    coordinator: EpeverSolarCoordinator = entry.runtime_data
    async_add_entities(
        EpeverSolarSelect(coordinator, field) for field in MODE_OPTIONS
    )


class EpeverSolarSelect(CoordinatorEntity[EpeverSolarCoordinator], SelectEntity):
    """A selector for one confirmed Solar Guardian setting."""

    _attr_entity_category = EntityCategory.CONFIG
    _attr_has_entity_name = True

    def __init__(self, coordinator: EpeverSolarCoordinator, field: str) -> None:
        super().__init__(coordinator)
        self.field = field
        self.address, self.shift, self.width = MODE_FIELDS[field]
        self.values = MODE_OPTIONS[field]
        self._attr_name = MODE_NAMES[field]
        self._attr_translation_key = field
        self._attr_options = list(self.values)
        self._attr_unique_id = f"{coordinator.entry.unique_id}_{field}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, coordinator.entry.unique_id)},
            name=coordinator.entry.data[CONF_NAME],
            manufacturer="Epever",
            model="HP Hybrid Inverter",
            configuration_url=f"http://{coordinator.entry.data[CONF_HOST]}",
        )

    def _current_value(self) -> int | None:
        raw = (self.coordinator.data or {}).get("modes", {}).get(self.address)
        if raw is None:
            return None
        return raw >> self.shift & ((1 << self.width) - 1)

    @property
    def available(self) -> bool:
        current = self._current_value()
        return super().available and self.coordinator.data_fresh and current in self.values.values()

    @property
    def current_option(self) -> str | None:
        current = self._current_value()
        return next((name for name, value in self.values.items() if value == current), None)

    async def async_select_option(self, option: str) -> None:
        await self.coordinator.async_set_mode(self.field, option)

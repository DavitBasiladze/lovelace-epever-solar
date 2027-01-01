"""Inverter fault information."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import CONF_HOST, CONF_NAME, DOMAIN
from .coordinator import EpeverSolarCoordinator

FAULT_BITS: dict[int, dict[int, str]] = {
    0x3006: {
        0: "DC bus overvoltage", 2: "Inverter output overcurrent", 4: "Battery overvoltage",
        5: "Battery undervoltage", 6: "DC bus undervoltage", 7: "Inverter output overvoltage",
        8: "Utility overvoltage", 9: "Utility overcurrent", 10: "Inverter over temperature",
        11: "Battery over temperature", 12: "Ambient over temperature", 13: "PV module 1 over temperature",
        14: "PV module 2 over temperature", 15: "PV1 overvoltage",
    },
    0x3007: {
        0: "PV1 undervoltage", 1: "PV1 overcurrent", 2: "PV2 overvoltage", 3: "PV2 undervoltage",
        4: "PV2 overcurrent", 5: "Battery or bus hardware overvoltage", 6: "Inverter hardware overvoltage",
        7: "Inverter hardware overcurrent", 8: "DC bus hardware overcurrent", 9: "Utility undervoltage",
        12: "Utility pre-charge timeout", 13: "Utility relay adhesion", 14: "PV module hardware fault",
        15: "Utility frequency error",
    },
    0x3008: {
        0: "Inverter voltage offset error", 1: "Load current offset error", 3: "Inverter current offset error",
        4: "DC bus current offset error", 5: "Battery overcurrent", 6: "Boost drive error",
        7: "Battery disconnected", 8: "Auxiliary power supply error",
    },
    0x3009: {
        0: "Load overload", 1: "Inverter undervoltage", 2: "Battery undervoltage alarm",
        3: "Load wiring error", 4: "PV1 pre-charge timeout", 5: "PV2 pre-charge timeout",
        6: "EEPROM error", 7: "Load overload lock", 8: "Battery activation failed",
        12: "Booster module over temperature", 14: "AFCI arc detected",
    },
    0x3009: {
        0: "Load overload", 1: "Inverter undervoltage", 2: "Battery undervoltage alarm",
        3: "Load wiring error", 4: "PV1 pre-charge timeout", 5: "PV2 pre-charge timeout",
        6: "EEPROM error", 7: "Load overload lock", 8: "Battery activation failed",
        12: "Booster module over temperature", 14: "AFCI arc detected",
    },
}

NOTICE_BITS: dict[int, dict[int, str]] = {
    0x3008: {
        9: "Remote temperature sensor not connected",
        10: "Ambient temperature sensor not connected",
        11: "PV1 temperature sensor not connected",
        12: "PV2 temperature sensor not connected",
        13: "Inverter temperature sensor not connected",
        14: "Low temperature: charging stopped",
        15: "Low temperature: discharging stopped",
    },
    0x3009: {13: "AFCI not connected"},
}


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Add the inverter problem sensor."""
    async_add_entities([EpeverFaultSensor(entry.runtime_data), EpeverFreshnessSensor(entry.runtime_data)])


class EpeverFaultSensor(CoordinatorEntity[EpeverSolarCoordinator], BinarySensorEntity):
    """Indicate whether any reported inverter fault bit is active."""

    _attr_device_class = BinarySensorDeviceClass.PROBLEM
    _attr_has_entity_name = True
    _attr_name = "Fault"
    _attr_translation_key = "fault"

    def __init__(self, coordinator: EpeverSolarCoordinator) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{coordinator.entry.unique_id}_fault"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, coordinator.entry.unique_id)},
            name=coordinator.entry.data[CONF_NAME],
            manufacturer="Epever",
            model="HP Hybrid Inverter",
            configuration_url=f"http://{coordinator.entry.data[CONF_HOST]}",
        )

    def _active_faults(self) -> list[str]:
        registers = (self.coordinator.data or {}).get("registers", {})
        return [
            name
            for address, definitions in FAULT_BITS.items()
            for bit, name in definitions.items()
            if registers.get(address, 0) & (1 << bit)
        ]

    def _active_notices(self) -> list[str]:
        registers = (self.coordinator.data or {}).get("registers", {})
        return [
            name
            for address, definitions in NOTICE_BITS.items()
            for bit, name in definitions.items()
            if registers.get(address, 0) & (1 << bit)
        ]

    @property
    def available(self) -> bool:
        return super().available and self.coordinator.data_fresh

    @property
    def is_on(self) -> bool:
        return bool(self._active_faults())

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "active_faults": self._active_faults(),
            "active_notices": self._active_notices(),
        }

class EpeverFreshnessSensor(CoordinatorEntity[EpeverSolarCoordinator], BinarySensorEntity):
    """True only while inverter data is trustworthy for automation."""

    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_has_entity_name = True
    _attr_translation_key = "data_fresh"
    _attr_name = "Data Fresh"

    def __init__(self, coordinator):
        super().__init__(coordinator)
        self._attr_unique_id = f"{coordinator.entry.unique_id}_data_fresh"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, coordinator.entry.unique_id)},
            name=coordinator.entry.data[CONF_NAME],
            manufacturer="Epever",
            model="HP Hybrid Inverter",
            configuration_url=f"http://{coordinator.entry.data[CONF_HOST]}",
        )

    @property
    def available(self):
        return True

    @property
    def is_on(self):
        return self.coordinator.data_fresh

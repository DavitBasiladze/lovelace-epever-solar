"""Measurements exposed by Epever Solar."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorEntityDescription, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import PERCENTAGE, UnitOfElectricCurrent, UnitOfElectricPotential, UnitOfEnergy, UnitOfFrequency, UnitOfPower, UnitOfTemperature
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import EntityCategory
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import CONF_HOST, CONF_NAME, DOMAIN
from .coordinator import EpeverSolarCoordinator


@dataclass(frozen=True)
class Measurement:
    """Register decoding information for one entity."""

    key: str
    name: str
    address: int
    unit: str | None = None
    divisor: int = 1
    signed: bool = False
    long: bool = False
    state_class: SensorStateClass | None = SensorStateClass.MEASUREMENT
    device_class: SensorDeviceClass | None = None
    shift: int = 0
    width: int = 16
    states: dict[int, str] | None = None
    entity_category: EntityCategory | None = None


V = UnitOfElectricPotential.VOLT
A = UnitOfElectricCurrent.AMPERE
W = UnitOfPower.WATT
HZ = UnitOfFrequency.HERTZ
C = UnitOfTemperature.CELSIUS
KWH = UnitOfEnergy.KILO_WATT_HOUR

MEASUREMENTS: tuple[Measurement, ...] = (
    Measurement("grid_voltage", "Grid Voltage", 0x300F, V, 10, device_class=SensorDeviceClass.VOLTAGE),
    Measurement("grid_current", "Grid Current", 0x3010, A, 10, device_class=SensorDeviceClass.CURRENT),
    Measurement("grid_frequency", "Grid Frequency", 0x3011, HZ, 10, device_class=SensorDeviceClass.FREQUENCY),
    Measurement("grid_power", "Grid Power", 0x3012, W, device_class=SensorDeviceClass.POWER),
    Measurement("load_voltage", "Load Voltage", 0x3013, V, 10, device_class=SensorDeviceClass.VOLTAGE),
    Measurement("load_current", "Load Current", 0x3016, A, 10, device_class=SensorDeviceClass.CURRENT),
    Measurement("load_frequency", "Load Frequency", 0x3019, HZ, 10, device_class=SensorDeviceClass.FREQUENCY),
    Measurement("load_power", "Load Power", 0x301A, W, device_class=SensorDeviceClass.POWER),
    Measurement("battery_voltage", "Battery Voltage", 0x3021, V, 10, device_class=SensorDeviceClass.VOLTAGE),
    Measurement("battery_current", "Battery Current", 0x3022, A, 10, signed=True, device_class=SensorDeviceClass.CURRENT),
    Measurement("battery_state_of_charge", "Battery State of Charge", 0x3023, PERCENTAGE, device_class=SensorDeviceClass.BATTERY),
    Measurement("battery_power", "Battery Power", 0x3024, W, signed=True, device_class=SensorDeviceClass.POWER),
    Measurement("pv1_voltage", "PV1 Voltage", 0x3026, V, 10, device_class=SensorDeviceClass.VOLTAGE),
    Measurement("pv2_voltage", "PV2 Voltage", 0x3027, V, 10, device_class=SensorDeviceClass.VOLTAGE),
    Measurement("pv1_current", "PV1 Current", 0x3029, A, 10, device_class=SensorDeviceClass.CURRENT),
    Measurement("pv2_current", "PV2 Current", 0x302A, A, 10, device_class=SensorDeviceClass.CURRENT),
    Measurement("pv1_power", "PV1 Power", 0x302C, W, device_class=SensorDeviceClass.POWER),
    Measurement("pv2_power", "PV2 Power", 0x302D, W, device_class=SensorDeviceClass.POWER),
    Measurement("pv_temperature", "PV Temperature", 0x3031, C, 10, signed=True, device_class=SensorDeviceClass.TEMPERATURE),
    Measurement("charging_status", "Charging Status", 0x3025, device_class=SensorDeviceClass.ENUM, shift=0, width=3, states={0: "Not charging", 1: "Float", 2: "Equalize", 3: "Boost"}, state_class=None),
    Measurement("battery_flow", "Battery Flow", 0x3038, device_class=SensorDeviceClass.ENUM, shift=11, width=2, states={0: "Idle", 1: "Charging", 2: "Discharging"}, state_class=None),
    Measurement("operating_mode", "Operating Mode", 0x3038, device_class=SensorDeviceClass.ENUM, shift=13, width=2, states={1: "Normal", 2: "Bypass"}, state_class=None),
    Measurement("grid_status", "Grid Status", 0x3038, device_class=SensorDeviceClass.ENUM, shift=3, width=2, states={1: "Normal", 2: "Abnormal"}, state_class=None),
    # Diagnostic values from the read-only register dump. Their register
    # meanings or scales are not fully confirmed, so keep them out of statistics.
    Measurement("load_power_raw", "Load Power? (0x301B)", 0x301B, W, signed=True, state_class=None, entity_category=EntityCategory.DIAGNOSTIC),
    Measurement("dc_bus_voltage", "DC Bus Voltage? (0x3020)", 0x3020, V, 10, state_class=None, entity_category=EntityCategory.DIAGNOSTIC),
    Measurement("battery_temperature", "Battery Temperature? (0x3030)", 0x3030, C, 10, signed=True, state_class=None, entity_category=EntityCategory.DIAGNOSTIC),
    Measurement("temperature_3", "Temperature 3? (0x3032)", 0x3032, C, 10, signed=True, state_class=None, entity_category=EntityCategory.DIAGNOSTIC),
    Measurement("temperature_4", "Temperature 4? (0x3033)", 0x3033, C, 10, signed=True, state_class=None, entity_category=EntityCategory.DIAGNOSTIC),
    Measurement("pv_power", "PV Power", 0x1057, W, device_class=SensorDeviceClass.POWER),
    Measurement("pv1_energy_today", "PV1 Energy Today", 0x1000, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("pv1_energy_total", "PV1 Energy Total", 0x1006, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("pv2_energy_today", "PV2 Energy Today", 0x1008, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("pv2_energy_total", "PV2 Energy Total", 0x100E, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("utility_charging_today", "Utility Charging Today", 0x101A, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("utility_charging_total", "Utility Charging Total", 0x1020, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("load_usage_today", "Load Usage Today", 0x102A, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("load_usage_total", "Load Usage Total", 0x1030, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("generation_today", "Generation Today", 0x1046, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("generation_total", "Generation Total", 0x104C, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("usage_today", "Usage Today", 0x104E, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
    Measurement("usage_total", "Usage Total", 0x1054, KWH, long=True, state_class=SensorStateClass.TOTAL_INCREASING, device_class=SensorDeviceClass.ENERGY),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Create the inverter's sensor entities."""
    coordinator: EpeverSolarCoordinator = entry.runtime_data
    async_add_entities(EpeverSolarSensor(coordinator, item) for item in MEASUREMENTS)


class EpeverSolarSensor(CoordinatorEntity[EpeverSolarCoordinator], SensorEntity):
    """A sensor decoded from one or two Modbus registers."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: EpeverSolarCoordinator, item: Measurement) -> None:
        super().__init__(coordinator)
        self.item = item
        self.entity_description = SensorEntityDescription(
            key=item.key,
            translation_key=item.key,
            name=item.name,
            native_unit_of_measurement=item.unit,
            device_class=item.device_class,
            state_class=item.state_class,
            entity_category=item.entity_category,
            options=[*item.states.values(), "unknown"] if item.states else None,
            suggested_display_precision=1 if item.divisor > 1 else 0,
        )
        self._attr_unique_id = f"{coordinator.entry.unique_id}_{item.key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, coordinator.entry.unique_id)},
            name=coordinator.entry.data[CONF_NAME],
            manufacturer="Epever",
            model="HP Hybrid Inverter",
            configuration_url=f"http://{coordinator.entry.data[CONF_HOST]}",
        )

    @property
    def native_value(self) -> float | str | None:
        registers = (self.coordinator.data or {}).get("registers", {})
        raw = registers.get(self.item.address)
        if raw is None:
            return None
        if self.item.states is not None:
            value = raw >> self.item.shift & ((1 << self.item.width) - 1)
            return self.item.states.get(value, "unknown")
        if self.item.long:
            high = registers.get(self.item.address + 1)
            if high is None:
                return None
            raw += high << 16
        elif self.item.signed and raw & 0x8000:
            raw -= 0x10000
        return raw / self.item.divisor

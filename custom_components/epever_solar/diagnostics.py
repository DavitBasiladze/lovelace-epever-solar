"""Download local connection and register diagnostics without network identifiers."""

from time import monotonic

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant


def _dump(registers):
    return {f"0x{address:04X}": value for address, value in registers.items()}


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry):
    coordinator = entry.runtime_data
    data = coordinator.data or {}
    return {
        "connection": coordinator.health.snapshot(monotonic()),
        "registers": _dump(data.get("registers", {})),
        "mode_registers": _dump(data.get("modes", {})),
        "register_log": [
            {"time": item["time"], "registers": _dump(item["registers"])}
            for item in coordinator.register_log
        ],
        "energy_accounting": coordinator.energy.dump(),
    }

"""Epever Solar integration and bundled Lovelace card."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import DOMAIN
from .coordinator import EpeverSolarCoordinator

CARD_URL = "/epever_solar/epever-solar.js"
CARD_REGISTERED = f"{DOMAIN}_card_registered"
PLATFORMS = [Platform.SENSOR, Platform.SELECT, Platform.BINARY_SENSOR]


async def _async_register_card(hass: HomeAssistant) -> None:
    """Serve and automatically register the card bundled in this integration."""
    if hass.data.get(CARD_REGISTERED):
        return
    card_path = Path(__file__).parent / "epever-solar.js"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(CARD_URL, str(card_path), cache_headers=False)]
    )
    add_extra_js_url(hass, CARD_URL)
    hass.data[CARD_REGISTERED] = True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up the configured inverter and its frontend card."""
    await _async_register_card(hass)
    coordinator = EpeverSolarCoordinator(hass, entry)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload the device platforms."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)

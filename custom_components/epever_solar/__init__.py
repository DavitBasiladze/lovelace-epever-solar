"""Epever Solar integration and bundled Lovelace card."""

from __future__ import annotations

import asyncio
import logging
import re
from pathlib import Path
from typing import Any

from homeassistant.components import frontend
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.lovelace import dashboard
from homeassistant.components.lovelace.const import LOVELACE_DATA
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from .const import CONF_NAME, DOMAIN
from .coordinator import EpeverSolarCoordinator

_LOGGER = logging.getLogger(__name__)
CARD_URL = "/epever_solar/epever-solar.js"
CARD_REGISTERED = f"{DOMAIN}_card_registered"
PLATFORMS = [Platform.SENSOR, Platform.SELECT, Platform.BINARY_SENSOR]

_CARD_TYPE = "custom:epever-solar-dashboard"


def _find_dashboard_cards(value: Any):
    """Yield Epever cards from a stored Lovelace configuration."""
    if isinstance(value, dict):
        if value.get("type") == _CARD_TYPE:
            yield value
        for child in value.values():
            yield from _find_dashboard_cards(child)
    elif isinstance(value, list):
        for child in value:
            yield from _find_dashboard_cards(child)


def _dashboard_has_entry_card(
    config: dict[str, Any], entry: ConfigEntry, registry: er.EntityRegistry
) -> bool:
    """Return whether a dashboard already contains this inverter's card."""
    entry_entities = {
        item.entity_id
        for item in registry.entities.values()
        if item.config_entry_id == entry.entry_id
    }
    for card in _find_dashboard_cards(config):
        if card.get("integration_entry_id") == entry.entry_id:
            return True
        configured = card.get("entities") or {}
        required = ("charging_mode", "discharging_mode", "charge_control_mode")
        if all(configured.get(field) in entry_entities for field in required):
            return True
    return False


def _entry_entity_ids(entry: ConfigEntry, registry: er.EntityRegistry) -> dict[str, str]:
    """Return stable card keys mapped to this entry's registered entity IDs."""
    prefix = f"{entry.unique_id}_"
    entities = {
        item.unique_id[len(prefix):]: item.entity_id
        for item in registry.entities.values()
        if item.config_entry_id == entry.entry_id and item.unique_id.startswith(prefix)
    }
    for alias, key in {
        "home_power": "load_power",
        "home_voltage": "load_voltage",
        "home_current": "load_current",
        "home_frequency": "load_frequency",
        "soc": "battery_state_of_charge",
    }.items():
        if key in entities:
            entities[alias] = entities[key]
    return entities


def _dashboard_config(entry: ConfigEntry, entities: dict[str, str]) -> dict[str, Any]:
    """Build the complete view with explicit entity IDs for the card."""
    return {
        "views": [
            {
                "title": "Energy",
                "path": "energy",
                "icon": "mdi:solar-power-variant",
                "type": "sections",
                "max_columns": 3,
                "sections": [
                    {
                        "type": "grid",
                        "column_span": 3,
                        "cards": [
                            {
                                "type": _CARD_TYPE,
                                "title": "Energy Flow",
                                "integration_entry_id": entry.entry_id,
                                "integration_unique_id": entry.unique_id,
                                "entities": entities,
                                "pv_max_w": 15000,
                                "home_max_w": 15000,
                                "grid_max_w": 10000,
                                "grid_options": {"columns": "full"},
                            }
                        ],
                    }
                ],
            }
        ]
    }


async def _async_create_dashboard(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Create one editable, sidebar Lovelace dashboard for this inverter."""
    lovelace_data = hass.data.get(LOVELACE_DATA)
    if lovelace_data is None:
        _LOGGER.warning("Lovelace is not ready; could not create the Epever dashboard")
        return

    registry = er.async_get(hass)
    required_controls = {"charging_mode", "discharging_mode", "charge_control_mode"}
    entities = _entry_entity_ids(entry, registry)
    for _ in range(20):
        if required_controls.issubset(entities):
            break
        await asyncio.sleep(0.25)
        entities = _entry_entity_ids(entry, registry)
    if not required_controls.issubset(entities):
        _LOGGER.warning("Epever entities were not ready; dashboard creation will be retried after restart")
        return

    for path, lovelace_config in lovelace_data.dashboards.items():
        try:
            existing_config = await lovelace_config.async_load(False)
        except Exception:
            continue
        entry_cards = [
            card for card in _find_dashboard_cards(existing_config)
            if card.get("integration_entry_id") == entry.entry_id
        ]
        if entry_cards:
            changed = False
            for card in entry_cards:
                configured = card.get("entities") or {}
                resolved = {**entities, **configured}
                if configured != resolved:
                    card["entities"] = resolved
                    changed = True
            if changed:
                await lovelace_config.async_save(existing_config)
                _LOGGER.info("Updated entity links in the Epever dashboard at /%s", path)
            return
        if _dashboard_has_entry_card(existing_config, entry, registry):
            return

    name = entry.data[CONF_NAME]
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "inverter"
    base_path = "epever-solar" if slug == "epever-solar" else f"epever-solar-{slug}"

    collection = dashboard.DashboardsCollection(hass)
    await collection.async_load()
    existing_paths = {
        item.get("url_path") for item in collection.async_items()
    } | {path for path in lovelace_data.dashboards if path}
    path = base_path
    if path in existing_paths:
        path = f"{base_path}-{entry.entry_id[:6]}"
    suffix = 2
    while path in existing_paths or frontend.async_panel_exists(hass, path):
        path = f"{base_path}-{entry.entry_id[:6]}-{suffix}"
        suffix += 1

    title = "Epever Solar" if slug == "epever-solar" else f"Epever Solar · {name}"
    dashboard_item = await collection.async_create_item(
        {
            "allow_single_word": True,
            "icon": "mdi:solar-power-variant",
            "require_admin": False,
            "show_in_sidebar": True,
            "title": title,
            "url_path": path,
        }
    )
    store = dashboard.LovelaceStorage(hass, dashboard_item)
    lovelace_data.dashboards[path] = store
    frontend.async_register_built_in_panel(
        hass,
        "lovelace",
        frontend_url_path=path,
        require_admin=False,
        show_in_sidebar=True,
        sidebar_title=title,
        sidebar_icon="mdi:solar-power-variant",
        config={"mode": "storage"},
    )
    await store.async_save(_dashboard_config(entry, entities))
    _LOGGER.info("Created Epever dashboard at /%s for %s", path, name)


async def _async_setup_dashboard(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Create or repair the dashboard without delaying integration setup."""
    try:
        await _async_create_dashboard(hass, entry)
    except Exception:
        _LOGGER.exception("Could not automatically create the Epever dashboard")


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
    hass.async_create_task(_async_setup_dashboard(hass, entry))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload the device platforms."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)

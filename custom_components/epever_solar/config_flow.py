"""Configuration flow for Epever Solar."""

from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError

from .const import CONF_HOST, CONF_NAME, CONF_PORT, CONF_UNIT_ID, DEFAULT_NAME, DEFAULT_PORT, DEFAULT_UNIT_ID, DOMAIN
from .modbus import validate_device
from .const import OPT_BATTERY_CAPACITY_KWH, OPT_BATTERY_RESERVE_SOC, OPT_TARIFF

_LOGGER = logging.getLogger(__name__)


class CannotConnect(HomeAssistantError):
    """The inverter could not be reached with the supplied settings."""


async def _validate(hass: HomeAssistant, data: dict[str, Any]) -> None:
    """Confirm the supplied endpoint responds as an Epever HP inverter."""
    try:
        connected = await hass.async_add_executor_job(
            validate_device, data[CONF_HOST], data[CONF_PORT], data[CONF_UNIT_ID]
        )
    except Exception as err:
        raise CannotConnect from err
    if not connected:
        raise CannotConnect


class EpeverSolarConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up a new Epever Solar device."""

    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return EpeverSolarAnalyticsOptions()


    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask for the inverter name and network connection on first setup."""
        errors: dict[str, str] = {}
        if user_input is not None:
            endpoint = f"{user_input[CONF_HOST]}:{user_input[CONF_PORT]}:{user_input[CONF_UNIT_ID]}"
            await self.async_set_unique_id(endpoint)
            self._abort_if_unique_id_configured()
            try:
                await _validate(self.hass, user_input)
            except CannotConnect:
                errors["base"] = "cannot_connect"
            except Exception:
                _LOGGER.exception("Unexpected setup error")
                errors["base"] = "unknown"
            else:
                return self.async_create_entry(
                    title=user_input[CONF_NAME],
                    data=user_input,
                )

        schema = vol.Schema(
            {
                vol.Required(CONF_NAME, default=DEFAULT_NAME): str,
                vol.Required(CONF_HOST): str,
                vol.Required(CONF_PORT, default=DEFAULT_PORT): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=65535)
                ),
                vol.Required(CONF_UNIT_ID, default=DEFAULT_UNIT_ID): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=247)
                ),
            }
        )
        return self.async_show_form(
            step_id="user",
            data_schema=schema,
            errors=errors,
            description_placeholders={"default_port": str(DEFAULT_PORT)},
        )


class EpeverSolarAnalyticsOptions(OptionsFlow):
    """Optional estimate inputs, not writes to the inverter."""

    async def async_step_init(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)
        options = self.config_entry.options
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema({
                vol.Required(OPT_BATTERY_CAPACITY_KWH, default=options.get(OPT_BATTERY_CAPACITY_KWH, 0.0)):
                    vol.All(vol.Coerce(float), vol.Range(min=0, max=10000)),
                vol.Required(OPT_BATTERY_RESERVE_SOC, default=options.get(OPT_BATTERY_RESERVE_SOC, 0.0)):
                    vol.All(vol.Coerce(float), vol.Range(min=0, max=100)),
                vol.Required(OPT_TARIFF, default=options.get(OPT_TARIFF, 0.0)):
                    vol.All(vol.Coerce(float), vol.Range(min=0, max=1000)),
            }),
        )

"""Configuration flow for Epever Solar."""

from __future__ import annotations

import logging
from ipaddress import ip_address
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError

from .const import CONF_HOST, CONF_NAME, CONF_PORT, CONF_UNIT_ID, DEFAULT_NAME, DEFAULT_PORT, DEFAULT_UNIT_ID, DOMAIN
from .modbus import validate_device
from .const import OPT_BATTERY_CAPACITY_KWH, OPT_BATTERY_RESERVE_SOC, OPT_TARIFF

_LOGGER = logging.getLogger(__name__)
_ENDPOINT_CONTEXT = "epever_solar_endpoint"


def _endpoint(data: dict[str, Any]) -> str:
    """Compare current endpoint data independently of the permanent entry ID."""
    host = data[CONF_HOST].strip()
    try:
        host = str(ip_address(host))
    except ValueError:
        host = host.casefold().rstrip(".")
    return f"{host}:{int(data[CONF_PORT])}:{int(data[CONF_UNIT_ID])}"


def _connection_schema(values: dict[str, Any]) -> dict:
    """Share input validation between setup and reconfiguration."""
    host = vol.Required(CONF_HOST, default=values[CONF_HOST]) if CONF_HOST in values else vol.Required(CONF_HOST)
    return {
        # The UI must serialize this schema. Strip and validate manually after
        # submission; arbitrary callables in a Voluptuous schema cause HTTP 500.
        host: str,
        vol.Required(CONF_PORT, default=values.get(CONF_PORT, DEFAULT_PORT)): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=65535)
        ),
        vol.Required(CONF_UNIT_ID, default=values.get(CONF_UNIT_ID, DEFAULT_UNIT_ID)): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=247)
        ),
    }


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
    """Set up or reconfigure an Epever Solar device."""

    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return EpeverSolarAnalyticsOptions()

    def _endpoint_configured(self, endpoint: str, exclude: str | None = None) -> bool:
        """Check connection settings, not IDs that may contain a past address."""
        return any(
            entry.entry_id != exclude and _endpoint(entry.data) == endpoint
            for entry in self._async_current_entries(include_ignore=False)
        )

    def _claim_endpoint(self, endpoint: str) -> bool:
        """Reserve this endpoint across concurrent setup and reconfigure flows."""
        self.context.pop(_ENDPOINT_CONTEXT, None)
        if self._async_in_progress(
            include_uninitialized=True, match_context={_ENDPOINT_CONTEXT: endpoint}
        ):
            return False
        self.context[_ENDPOINT_CONTEXT] = endpoint
        return True

    def _new_unique_id(self, endpoint: str) -> str:
        """Keep the original ID format unless a moved device still owns that ID.

        Never recycle an existing ID, even when its original network address is
        free. A distinct inverter installed at that address receives a suffix.
        """
        reserved = {entry.unique_id for entry in self._async_current_entries(include_ignore=True)}
        candidate = endpoint
        suffix = 2
        while candidate in reserved:
            candidate = f"{endpoint}#{suffix}"
            suffix += 1
        return candidate

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask for the inverter name and network connection on first setup."""
        errors: dict[str, str] = {}
        if user_input is not None:
            user_input = {**user_input, CONF_HOST: user_input[CONF_HOST].strip()}
            if not user_input[CONF_HOST]:
                errors[CONF_HOST] = "invalid_host"
            else:
                endpoint = _endpoint(user_input)
                if self._endpoint_configured(endpoint):
                    return self.async_abort(reason="already_configured")
                if not self._claim_endpoint(endpoint):
                    return self.async_abort(reason="endpoint_in_progress")
                await self.async_set_unique_id(self._new_unique_id(endpoint))
                self._abort_if_unique_id_configured()
                try:
                    await _validate(self.hass, user_input)
                except CannotConnect:
                    errors["base"] = "cannot_connect"
                except Exception:
                    _LOGGER.exception("Unexpected setup error")
                    errors["base"] = "unknown"
                else:
                    if self._endpoint_configured(endpoint):
                        return self.async_abort(reason="already_configured")
                    return self.async_create_entry(
                        title=user_input[CONF_NAME],
                        data=user_input,
                    )
                self.context.pop(_ENDPOINT_CONTEXT, None)
                # A failed connection must not reserve the ID while the form is open.
                await self.async_set_unique_id(None)

        values = user_input or {}
        schema = vol.Schema({
            vol.Required(CONF_NAME, default=values.get(CONF_NAME, DEFAULT_NAME)): str,
            **_connection_schema(values),
        })
        return self.async_show_form(
            step_id="user",
            data_schema=schema,
            errors=errors,
            description_placeholders={"default_port": str(DEFAULT_PORT)},
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Change connection settings without replacing the existing inverter entry."""
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            # Accept only connection settings; name, unique_id, entry_id and
            # options are deliberately not part of this update.
            connection = {key: user_input[key] for key in (CONF_HOST, CONF_PORT, CONF_UNIT_ID)}
            connection[CONF_HOST] = connection[CONF_HOST].strip()
            endpoint = _endpoint(connection)
            if not connection[CONF_HOST]:
                errors[CONF_HOST] = "invalid_host"
            elif self._endpoint_configured(endpoint, exclude=entry.entry_id):
                errors["base"] = "endpoint_in_use"
            elif not self._claim_endpoint(endpoint):
                errors["base"] = "endpoint_in_progress"
            else:
                try:
                    await _validate(self.hass, connection)
                except CannotConnect:
                    errors["base"] = "cannot_connect"
                except Exception:
                    _LOGGER.exception("Unexpected reconfiguration error")
                    errors["base"] = "unknown"
                else:
                    if self._endpoint_configured(endpoint, exclude=entry.entry_id):
                        errors["base"] = "endpoint_in_use"
                    else:
                        # No unique_id/title/options override. HA reloads this
                        # entry, preserving its registry records and storage key.
                        return self.async_update_reload_and_abort(
                            entry, data_updates=connection,
                            reload_even_if_entry_is_unchanged=False,
                        )
                self.context.pop(_ENDPOINT_CONTEXT, None)

        return self.async_show_form(
            step_id="reconfigure",
            data_schema=vol.Schema(_connection_schema(user_input or dict(entry.data))),
            errors=errors,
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

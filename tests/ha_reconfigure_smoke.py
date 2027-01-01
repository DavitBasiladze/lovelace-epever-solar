"""Real HA registry/reload integration test, simulated inverter network only."""
from __future__ import annotations

import asyncio
import logging
import json
from pathlib import Path
import shutil
import tempfile
from unittest.mock import AsyncMock, patch

from homeassistant import loader
from homeassistant.components.config.config_entries import (
    ConfigManagerFlowIndexView, ConfigManagerFlowResourceView,
)
from homeassistant.config_entries import ConfigEntries, ConfigEntryState
from homeassistant.const import __version__ as HA_VERSION
from homeassistant.core import HomeAssistant
from homeassistant.helpers import (
    area_registry, category_registry, device_registry, entity, entity_registry,
    floor_registry, frame, issue_registry, label_registry, restore_state,
)
from homeassistant.setup import async_setup_component

from custom_components.epever_solar.const import DOMAIN, SCAN_INTERVAL

logging.basicConfig(level=logging.WARNING)
OLD = {"host": "inverter-a.local", "port": 9999, "unit_id": 1}
NEW = {"host": "192.0.2.42", "port": 8899, "unit_id": 2}
OTHER = {"host": "inverter-b.local", "port": 9999, "unit_id": 1}
FAILED = {"host": "no-connection.invalid", "port": 9999, "unit_id": 1}
OPTIONS = {"battery_capacity_kwh": 4.8, "battery_reserve_soc": 40, "electricity_tariff": 0.33}


async def main():
    with tempfile.TemporaryDirectory() as config_dir:
        source = Path(__file__).resolve().parents[1] / "custom_components" / DOMAIN
        shutil.copytree(source, Path(config_dir) / "custom_components" / DOMAIN,
                        ignore=shutil.ignore_patterns("__pycache__"))
        hass = HomeAssistant(config_dir)
        loader.async_setup(hass)
        frame.async_setup(hass)
        entity.async_setup(hass)
        device_registry.async_setup(hass)
        hass.config_entries = ConfigEntries(hass, {})
        await hass.config_entries.async_initialize()
        for registry in (area_registry, category_registry, device_registry, entity_registry,
                         floor_registry, issue_registry, label_registry, restore_state):
            await registry.async_load(hass)
        # The only UI side effect of the integration is registration of the
        # unchanged static card. Do not start an HTTP server for this test.
        hass.config.components.update({"frontend", "http"})

        # Modbus reads and validation are simulated; no physical inverter writes.
        counters = {"generation": 100, "load": 200}
        read_calls = []
        offline_hosts = set()
        validation_calls = []
        def read(host, port, unit):
            read_calls.append((host, port, unit))
            if host in offline_hosts:
                raise TimeoutError("simulated inverter IP change")
            registers = {i: 0 for i in range(0x1000, 0x1058)}
            registers.update({i: 0 for i in range(0x3000, 0x3040)})
            registers.update({0x104C: counters["generation"], 0x1030: counters["load"],
                              0x3024: 400, 0x1057: 1000, 0x301A: 600,
                              0x3012: 0, 0x3023: 75})
            return {"registers": registers, "modes": {}}
        def validate(host, port, unit):
            validation_calls.append((host, port, unit))
            return host != FAILED["host"]

        index_view = ConfigManagerFlowIndexView(hass.config_entries.flow)
        resource_view = ConfigManagerFlowResourceView(hass.config_entries.flow)

        def assert_serializable(form, expected_fields):
            # Exercise the real HA HTTP response serializer, not just the
            # Python flow. The old str.strip validator raised HTTP 500 here.
            assert form["type"] == "form", form
            payload = resource_view._prepare_result_json(form)
            fields = {field["name"]: field for field in payload["data_schema"]}
            assert set(fields) == set(expected_fields), fields
            assert fields["host"]["type"] == "string", fields
            return fields

        async def open_ui_form(entry=None):
            # Real frontend/API initialization path, no live HTTP server needed.
            request = {"handler": DOMAIN}
            if entry is not None:
                request["entry_id"] = entry.entry_id
            response = await index_view._post_impl(None, request)
            assert response.status == 200, response
            form = json.loads(response.body)
            assert form["type"] == "form", form
            assert form["step_id"] == ("reconfigure" if entry else "user"), form
            fields = {field["name"]: field for field in form["data_schema"]}
            assert set(fields) == (set(OLD) if entry else {"name", *OLD}), fields
            assert fields["host"]["type"] == "string", fields
            if entry is not None:
                assert all(fields[k]["default"] == entry.data[k] for k in OLD), fields
            return form

        async def add(name, connection):
            form = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
            assert_serializable(form, {"name", *OLD})
            return await hass.config_entries.flow.async_configure(
                form["flow_id"], {"name": name, **connection})
        async def reconfigure(entry):
            form = await hass.config_entries.flow.async_init(
                DOMAIN, context={"source": "reconfigure", "entry_id": entry.entry_id})
            assert_serializable(form, OLD)
            return form

        try:
            with (
                patch(f"custom_components.{DOMAIN}._async_register_card", AsyncMock()),
                patch(f"custom_components.{DOMAIN}.config_flow.validate_device", side_effect=validate),
                patch(f"custom_components.{DOMAIN}.coordinator.read_snapshot", side_effect=read),
                patch(f"custom_components.{DOMAIN}.coordinator.write_mode",
                      side_effect=AssertionError("Config flow must never write to inverter")),
            ):
                assert await async_setup_component(hass, DOMAIN, {})
                initial = await open_ui_form()
                result = await hass.config_entries.flow.async_configure(
                    initial["flow_id"], {"name": "Blank host", **OLD, "host": "   "})
                assert result["errors"] == {"host": "invalid_host"}, result
                assert_serializable(result, {"name", *OLD})
                assert not validation_calls, validation_calls
                hass.config_entries.flow.async_abort(initial["flow_id"])
                result = await add("Main Solar", {**OLD, "host": f"  {OLD['host']}  "})
                assert result["type"] == "create_entry", result
                entry = result["result"]
                await hass.async_block_till_done()
                assert entry.state == ConfigEntryState.LOADED, entry.state
                hass.config_entries.async_update_entry(entry, options=OPTIONS)
                uid, eid, title = entry.unique_id, entry.entry_id, entry.title
                assert uid == "inverter-a.local:9999:1"
                coordinator = entry.runtime_data
                assert coordinator.update_interval == SCAN_INTERVAL
                assert coordinator._store.key.endswith(f"{eid}.energy")
                er = entity_registry.async_get(hass)
                dr = device_registry.async_get(hass)
                device = next(d for d in device_registry.async_entries_for_config_entry(dr, eid) if (DOMAIN, uid) in d.identifiers)
                assert device is not None
                device_id = device.id
                entities = entity_registry.async_entries_for_config_entry(er, eid)
                assert len(entities) >= 40, len(entities)
                # Preserve genuine user-customised entity IDs across reconfigure.
                pv = next(e for e in entities if e.unique_id == f"{uid}_pv_power")
                er.async_update_entity(pv.entity_id, new_entity_id="sensor.custom_pv_power")
                await hass.async_block_till_done()
                original_registry = {e.unique_id: (e.id, e.entity_id, e.device_id)
                                     for e in entity_registry.async_entries_for_config_entry(er, eid)}
                counters["generation"] += 7
                counters["load"] += 3
                await coordinator.async_refresh()
                old_generation = coordinator.energy.value("generation", "month")
                old_usage = coordinator.energy.value("load_usage", "month")
                assert old_generation == 7 and old_usage == 3, (old_generation, old_usage)

                # The old DHCP address is already offline when the user opens the form.
                offline_hosts.add(OLD["host"])
                for _ in range(3):
                    await coordinator.async_refresh()
                assert not coordinator.data_fresh and not coordinator.last_update_success
                # The real API initializes the reconfigure form and returns
                # a JSON response with the existing connection details.
                ui_form = await open_ui_form(entry)
                checks_before = len(validation_calls)
                blank = await hass.config_entries.flow.async_configure(
                    ui_form["flow_id"], {**NEW, "host": "   "})
                assert blank["errors"] == {"host": "invalid_host"}, blank
                assert_serializable(blank, OLD)
                assert len(validation_calls) == checks_before
                assert entry.runtime_data is coordinator
                hass.config_entries.flow.async_abort(ui_form["flow_id"])
                print("PASS: native setup and reconfigure HTTP form responses serialize, including blank-host errors")
                # Failed candidate: no persisted change and no reload.
                form = await reconfigure(entry)
                assert form["type"] == "form" and form["step_id"] == "reconfigure"
                assert form["data_schema"]({}) == OLD, form["data_schema"]({})
                result = await hass.config_entries.flow.async_configure(form["flow_id"], FAILED)
                assert result["type"] == "form" and result["errors"]["base"] == "cannot_connect", result
                assert_serializable(result, OLD)
                assert result["data_schema"]({}) == FAILED
                assert all(entry.data[k] == v for k, v in OLD.items())
                assert entry.runtime_data is coordinator
                assert entry.entry_id == eid and entry.unique_id == uid
                # Successful correction of failed form reloads the same entry.
                result = await hass.config_entries.flow.async_configure(
                    form["flow_id"], {**NEW, "host": f"  {NEW['host']}  "})
                assert result["type"] == "abort" and result["reason"] == "reconfigure_successful", result
                await hass.async_block_till_done()
                assert entry.state == ConfigEntryState.LOADED
                assert (entry.entry_id, entry.unique_id, entry.title) == (eid, uid, title)
                assert dict(entry.options) == OPTIONS and entry.data["name"] == "Main Solar"
                assert all(entry.data[k] == v for k, v in NEW.items()), entry.data
                assert entry.runtime_data is not coordinator
                new = entry.runtime_data
                assert (new.host, new.port, new.unit_id) == tuple(NEW.values())
                assert new.update_interval == SCAN_INTERVAL
                assert read_calls[-1] == tuple(NEW.values())
                assert new._store.key == coordinator._store.key
                assert new.energy.value("generation", "month") == old_generation
                assert new.energy.value("load_usage", "month") == old_usage
                assert new.energy.value("generation", "year") == 7
                assert next(d for d in device_registry.async_entries_for_config_entry(dr, eid) if (DOMAIN, uid) in d.identifiers).id == device_id
                assert next(d for d in device_registry.async_entries_for_config_entry(dr, eid) if (DOMAIN, uid) in d.identifiers).configuration_url == f"http://{NEW['host']}"
                assert original_registry == {e.unique_id: (e.id, e.entity_id, e.device_id)
                            for e in entity_registry.async_entries_for_config_entry(er, eid)}
                assert float(hass.states.get("sensor.custom_pv_power").state) == 1000.0, hass.states.get("sensor.custom_pv_power")
                print(f"PASS: {len(original_registry)} registry entities, device ID, options, energy storage, new endpoint and custom entity ID preserved")

                # Same connection: success without a needless reload.
                form = await reconfigure(entry)
                result = await hass.config_entries.flow.async_configure(form["flow_id"], NEW)
                assert result["reason"] == "reconfigure_successful"
                await hass.async_block_till_done()
                assert entry.runtime_data is new

                # New add cannot duplicate the device at its current address.
                rejected = await add("Duplicate", NEW)
                assert rejected["type"] == "abort" and rejected["reason"] == "already_configured", rejected
                other = await add("Other Inverter", OTHER)
                assert other["type"] == "create_entry", other
                await hass.async_block_till_done()
                form = await reconfigure(entry)
                result = await hass.config_entries.flow.async_configure(
                    form["flow_id"], {**OTHER, "host": "INVERTER-B.LOCAL."})
                assert result["type"] == "form" and result["errors"]["base"] == "endpoint_in_use", result
                assert_serializable(result, OLD)
                assert entry.runtime_data is new and entry.data["host"] == NEW["host"]
                hass.config_entries.flow.async_abort(form["flow_id"])

                # The *old* connection can be assigned to a different inverter
                # without stealing its original, permanent legacy unique_id.
                offline_hosts.discard(OLD["host"])
                reused = await add("Third Inverter", OLD)
                assert reused["type"] == "create_entry", reused
                assert reused["result"].unique_id == uid + "#2"
                await hass.async_block_till_done()
                assert entry.unique_id == uid
                assert next(d for d in device_registry.async_entries_for_config_entry(dr, eid) if (DOMAIN, uid) in d.identifiers).id == device_id
                print("PASS: duplicate-current-endpoint rejected; old IP can be reused by distinct inverter")
                # A competing live flow cannot reserve the address during a
                # connection check. A failed competing flow leaves its entry intact.
                target = {"host": "192.0.2.99", "port": 9999, "unit_id": 1}
                validating, release = asyncio.Event(), asyncio.Event()
                async def delayed_check(_hass, candidate):
                    assert candidate == target
                    validating.set()
                    await release.wait()
                with patch(f"custom_components.{DOMAIN}.config_flow._validate", side_effect=delayed_check):
                    first = await reconfigure(entry)
                    task = asyncio.create_task(hass.config_entries.flow.async_configure(first["flow_id"], target))
                    await asyncio.wait_for(validating.wait(), timeout=5)
                    second = await reconfigure(other["result"])
                    conflict = await hass.config_entries.flow.async_configure(second["flow_id"], target)
                    assert conflict["type"] == "form" and conflict["errors"]["base"] == "endpoint_in_progress", conflict
                    assert_serializable(conflict, OLD)
                    hass.config_entries.flow.async_abort(second["flow_id"])
                    release.set()
                    assert (await task)["reason"] == "reconfigure_successful"
                    await hass.async_block_till_done()
                assert other["result"].data["host"] == OTHER["host"]
                assert entry.data["host"] == target["host"] and entry.unique_id == uid
                print("PASS: concurrent endpoint reservation prevents duplicate configurations")
                assert len(hass.config_entries.async_entries(DOMAIN)) == 3
                for configured in hass.config_entries.async_entries(DOMAIN):
                    assert await hass.config_entries.async_unload(configured.entry_id)
                await hass.async_block_till_done()
                print(f"Home Assistant {HA_VERSION}: reconfigure smoke test PASS")
        finally:
            await hass.async_stop(force=True)

if __name__ == "__main__":
    asyncio.run(main())

"""Exercise the real coordinator against minimal HA interfaces and fake I/O."""
import importlib
import sys
import types
import unittest
from pathlib import Path
from unittest.mock import Mock, AsyncMock, patch


class FakeCoordinator:
    @classmethod
    def __class_getitem__(cls, _item):
        return cls

    def __init__(self, hass, *_args, **_kwargs):
        self.hass = hass
        self.data = None
        self.last_update_success = True
        self.async_update_listeners = Mock()
        self.async_request_refresh = AsyncMock()

    async def _async_setup(self):
        pass

    async def async_shutdown(self):
        pass


class FakeStore:
    def __init__(self, *_args):
        self.async_load = AsyncMock(return_value=None)
        self.async_save = AsyncMock()


class UpdateFailed(Exception):
    pass


class HomeAssistantError(Exception):
    pass


def load_coordinator():
    package = types.ModuleType("_epever_coordinator_test")
    package.__path__ = [str(Path(__file__).resolve().parents[1] / "custom_components/epever_solar")]
    modules = {package.__name__: package}
    dummy = {
        "homeassistant.config_entries": {"ConfigEntry": object},
        "homeassistant.core": {"HomeAssistant": object, "callback": lambda f: f},
        "homeassistant.exceptions": {"HomeAssistantError": HomeAssistantError},
        "homeassistant.helpers.event": {"async_call_later": Mock(return_value=Mock())},
        "homeassistant.helpers.storage": {"Store": FakeStore},
        "homeassistant.helpers.update_coordinator": {"DataUpdateCoordinator": FakeCoordinator, "UpdateFailed": UpdateFailed},
        "homeassistant.util": {"dt": types.SimpleNamespace(as_local=lambda now: now)},
        package.__name__ + ".modbus": {"read_snapshot": Mock(), "write_mode": Mock()},
    }
    for key, attrs in dummy.items():
        module = types.ModuleType(key)
        module.__dict__.update(attrs)
        modules[key] = module
    with patch.dict(sys.modules, modules):
        return importlib.import_module(package.__name__ + ".coordinator")


co = load_coordinator()


class CoordinatorTests(unittest.IsolatedAsyncioTestCase):
    async def test_two_retained_polls_third_unavailable_and_recovery(self):
        snapshot = {"registers": {0x3024: 100}, "modes": {}}
        next_snapshot = {"registers": {0x3024: 200}, "modes": {}}
        executor = AsyncMock(side_effect=[snapshot, TimeoutError(), TimeoutError(), TimeoutError(), TimeoutError(), next_snapshot, None])
        hass = types.SimpleNamespace(async_add_executor_job=executor)
        entry = types.SimpleNamespace(entry_id="test", data={"host":"test", "port":9999, "unit_id":1})
        coordinator = co.EpeverSolarCoordinator(hass, entry)
        await coordinator._async_setup()
        coordinator.data = await coordinator._async_update_data()
        self.assertTrue(coordinator.data_fresh)
        for i in range(1, 3):
            self.assertIs(await coordinator._async_update_data(), snapshot)
            self.assertEqual(coordinator.health.failures, i)
            self.assertFalse(coordinator.data_fresh)
            self.assertEqual(coordinator.connection_status,"reconnecting")
            calls = executor.call_count
            with self.assertRaises(HomeAssistantError):
                await coordinator.async_set_mode("charging_mode", "Solar Only")
            self.assertEqual(executor.call_count, calls)
        with self.assertRaises(UpdateFailed):
            await coordinator._async_update_data()
        self.assertEqual(coordinator.connection_status,"offline")
        coordinator.last_update_success = False
        with self.assertRaises(UpdateFailed):
            await coordinator._async_update_data()
        coordinator.async_update_listeners.assert_called()
        coordinator.data = await coordinator._async_update_data()
        self.assertIs(coordinator.data, next_snapshot)
        self.assertTrue(coordinator.data_fresh)
        self.assertEqual(coordinator.health.failures, 0)
        await coordinator.async_set_mode("charging_mode", "Solar Only")
        coordinator.async_request_refresh.assert_awaited_once()
        await coordinator.async_shutdown()
        coordinator._store.async_save.assert_awaited()

    async def test_initial_failure_never_exposes_empty_snapshot(self):
        hass = types.SimpleNamespace(async_add_executor_job=AsyncMock(side_effect=TimeoutError()))
        entry = types.SimpleNamespace(entry_id="test", data={"host":"test", "port":9999, "unit_id":1})
        coordinator = co.EpeverSolarCoordinator(hass,entry)
        await coordinator._async_setup()
        with self.assertRaises(UpdateFailed):
            await coordinator._async_update_data()
        self.assertFalse(coordinator.data_fresh)
        self.assertEqual(coordinator.connection_status, "offline")


if __name__ == "__main__":
    unittest.main()

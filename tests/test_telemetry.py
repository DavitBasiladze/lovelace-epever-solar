"""Pure tests for freshness, calendar accounting, and estimates."""
import importlib.util
from datetime import datetime, timedelta, timezone
from pathlib import Path
import unittest
from zoneinfo import ZoneInfo

spec = importlib.util.spec_from_file_location("telemetry", Path(__file__).resolve().parents[1] / "custom_components/epever_solar/telemetry.py")
t = importlib.util.module_from_spec(spec)
spec.loader.exec_module(t)
NOW = datetime(2027, 1, 1, 12, tzinfo=ZoneInfo("Asia/Tbilisi"))


def regs(gen=100, load=200, daily=5, battery=-1200, pv=2000, grid=200, home=2500):
    return {
        0x104C: gen, 0x104D: 0, 0x1030: load, 0x1031: 0,
        0x1046: daily, 0x1047: 0, 0x3024: battery & 0xffff,
        0x1057: pv, 0x3012: grid, 0x301A: home, 0x3023: 80,
    }


class HealthTests(unittest.TestCase):
    def test_retention_threshold_and_recovery(self):
        health = t.ConnectionHealth()
        self.assertEqual(health.status(0), "offline")
        health.success(NOW, 100, 350.1)
        self.assertTrue(health.fresh(100))
        self.assertEqual(health.response_ms, 350)
        self.assertEqual(health.status(109), "online")
        self.assertEqual(health.status(111), "reconnecting")
        for i in range(1, 4):
            health.failure("Timeout")
            self.assertFalse(health.fresh(101 + i))
            self.assertEqual(health.status(101+i), "reconnecting" if i < 3 else "offline")
        self.assertEqual(health.last_success, NOW)
        health.success(NOW, 120, 300)
        self.assertEqual(health.status(120), "degraded")
        self.assertTrue(health.fresh(120))
        for i in range(20):
            health.success(NOW, 121+i, 300)
        self.assertEqual(health.quality, 100)
        self.assertEqual(health.status(140), "online")


class EnergyTests(unittest.TestCase):
    def test_estimates_separate_battery_and_grid(self):
        e = t.EnergyTracker()
        e.update(NOW, regs())
        e.update(NOW + timedelta(seconds=3), regs(battery=600))
        self.assertAlmostEqual(e.value("battery_discharge", "day"), .001)
        self.assertAlmostEqual(e.value("battery_charge", "day"), 0)
        self.assertAlmostEqual(e.value("grid_import", "day"), 200*3/3600000)
        self.assertAlmostEqual(e.value("direct_solar", "day"), 1100*3/3600000)
        e.update(NOW + timedelta(seconds=6), regs(gen=101, load=202, daily=6, battery=600))
        self.assertAlmostEqual(e.value("battery_charge", "total"), .0005)
        self.assertEqual(e.value("generation", "month"), 1)
        self.assertEqual(e.value("load_usage", "day"), 2)
        self.assertEqual(e.value("generation", "day"), 6)
        self.assertTrue(e.attributes("load_usage","day")["partial"])
        self.assertFalse(e.attributes("generation","day")["partial"])

    def test_gap_and_restart_do_not_invent_energy(self):
        e = t.EnergyTracker()
        e.update(NOW, regs())
        e.update(NOW + timedelta(seconds=3), regs())
        e.gap()
        e.update(NOW + timedelta(minutes=1), regs(gen=102))
        self.assertAlmostEqual(e.value("battery_discharge", "total"), .001)
        self.assertEqual(e.value("generation", "month"), 2)
        e = t.EnergyTracker(e.dump())
        e.gap()
        e.update(NOW + timedelta(minutes=5), regs(gen=103))
        self.assertAlmostEqual(e.value("battery_discharge", "total"), .001)
        self.assertEqual(e.value("generation", "month"), 3)
        e.update(NOW + timedelta(minutes=5, seconds=3), regs(gen=103))
        self.assertAlmostEqual(e.value("battery_discharge", "total"), .002)
        self.assertTrue(e.attributes("battery_discharge", "day")["partial"])

    def test_calendar_rollover(self):
        e = t.EnergyTracker()
        midnight = datetime(2027, 1, 1, tzinfo=ZoneInfo("Asia/Tbilisi"))
        e.update(midnight-timedelta(seconds=1), regs())
        e.update(midnight+timedelta(seconds=2), regs(gen=103, load=203,daily=2))
        for period in t.PERIODS:
            self.assertAlmostEqual(e.value("battery_discharge", period), 1200*2/3600000)
            self.assertAlmostEqual(e.value("load_usage", period), 2)
            self.assertFalse(e.attributes("load_usage", period)["partial"])
        self.assertEqual(e.attributes("generation", "year")["period_start"], "2027-01-01")
        self.assertAlmostEqual(e.value("battery_discharge", "total"), .001)

    def test_counter_reset_and_long_cross_period_gap(self):
        e = t.EnergyTracker()
        e.update(NOW, regs())
        e.update(NOW+timedelta(seconds=3), regs(gen=101))
        e.update(NOW+timedelta(seconds=6), regs(gen=0, daily=0))
        self.assertEqual(e.value("generation", "month"), 1)
        self.assertTrue(e.attributes("generation","month")["partial"])
        later = NOW.replace(month=2)
        e.update(later, regs(gen=200))
        self.assertEqual(e.value("generation","month"), 0)
        self.assertTrue(e.attributes("generation","month")["partial"])
        self.assertEqual(e.value("battery_discharge","month"), 0)

    def test_missing_metrics_and_runtime(self):
        e = t.EnergyTracker()
        e.update(NOW, {})
        self.assertIsNone(e.value("grid_import","day"))
        self.assertIsNone(e.value("generation","month"))
        self.assertEqual(t.runtime_hours(regs(), 4.8, 30), 2)
        self.assertIsNone(t.runtime_hours(regs(battery=20), 4.8, 30))
        self.assertIsNone(t.runtime_hours(regs(), 0, 30))
        self.assertEqual(t.runtime_hours(regs(), 4.8, 90), 0)
        self.assertIsNone(t.sample_powers({0x3012: 0xffff})["grid_import"])


if __name__ == "__main__":
    unittest.main()

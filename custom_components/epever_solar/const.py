"""Constants for Epever Solar."""

from datetime import timedelta

DOMAIN = "epever_solar"
CONF_NAME = "name"
CONF_HOST = "host"
CONF_PORT = "port"
CONF_UNIT_ID = "unit_id"

DEFAULT_NAME = "Epever Solar"
DEFAULT_PORT = 9999
DEFAULT_UNIT_ID = 1
SCAN_INTERVAL = timedelta(seconds=3)

OPT_BATTERY_CAPACITY_KWH = "battery_capacity_kwh"
OPT_BATTERY_RESERVE_SOC = "battery_reserve_soc"
OPT_TARIFF = "electricity_tariff"

INIT_SEQUENCE = bytes.fromhex("20020000")

LIVE_START = 0x3000
LIVE_COUNT = 0x40
MODE_START = 0x90C0
MODE_COUNT = 16

MODE_FIELDS = {
    "charging_mode": (0x90C8, 6, 2),
    "discharging_mode": (0x90C8, 9, 2),
    "charge_control_mode": (0x90CE, 0, 1),
}

MODE_OPTIONS = {
    "charging_mode": {
        "Solar Only": 0,
        "Solar First": 1,
        "Utility and Solar": 2,
        "Utility First": 3,
    },
    "discharging_mode": {
        "PV-Bypass-Battery": 0,
        "PV-Battery-Bypass": 1,
        "Bypass-PV-Battery": 2,
    },
    "charge_control_mode": {"Voltage": 0, "SOC": 1},
}

MODE_NAMES = {
    "charging_mode": "Charging Mode",
    "discharging_mode": "Discharging Mode",
    "charge_control_mode": "Battery Control Mode",
}

# Optional energy totals reported by the HP hybrid series.
ENERGY_BLOCKS = (
    (0x1000, 16),
    (0x1018, 10),
    (0x102A, 8),
    (0x1046, 16),
    (0x1056, 2),
)

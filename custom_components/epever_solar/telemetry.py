"""Connection health and persistent energy accounting, independent of HA."""

from __future__ import annotations

from collections import deque
from copy import deepcopy
from datetime import datetime
from math import isfinite

MAX_FAILURES = 3
FRESH_SECONDS = 10
MAX_SAMPLE_GAP = 10
QUALITY_WINDOW = 20
COUNTERS = {"generation": 0x104C, "load_usage": 0x1030}
SAMPLED = ("battery_charge", "battery_discharge", "grid_import", "direct_solar")
METRICS = (*COUNTERS, *SAMPLED)
PERIODS = ("day", "month", "year")


def number(value):
    """Accept only finite numeric data."""
    return value if isinstance(value, (int, float)) and not isinstance(value, bool) and isfinite(value) else None


def register32(registers, address):
    low, high = registers.get(address), registers.get(address + 1)
    if low is None or high is None or (low == 0xFFFF and high == 0xFFFF):
        return None
    return low + (high << 16)


def signed_register(registers, address):
    value = registers.get(address)
    return None if value is None else value - 0x10000 if value & 0x8000 else value


def sample_powers(registers):
    battery = signed_register(registers, 0x3024)
    pv = registers.get(0x1057)
    if pv is None and 0x302C in registers and 0x302D in registers:
        pv = registers[0x302C] + registers[0x302D]
    grid, load = registers.get(0x3012), registers.get(0x301A)
    # The HP map reports import, not signed export. Do not infer solar energy
    # stored in a battery or exported to the grid. This is a lower-bound
    # estimate of direct PV contribution to measured inverter load.
    direct = None
    if None not in (pv, grid, load, battery) and all(0 <= x < 0xFFFF for x in (pv, grid, load)):
        direct = min(pv, max(0, load - grid - max(0, -battery)))
    return {
        "battery_charge": max(0, battery) if battery is not None else None,
        "battery_discharge": max(0, -battery) if battery is not None else None,
        "grid_import": grid if grid is not None and grid != 0xFFFF else None,
        "direct_solar": direct,
    }


def period_start(dt, period):
    date = dt.date()
    if period == "month":
        date = date.replace(day=1)
    elif period == "year":
        date = date.replace(month=1, day=1)
    return datetime.combine(date, datetime.min.time(), tzinfo=dt.tzinfo)


class ConnectionHealth:
    def __init__(self):
        self.recent = deque(maxlen=QUALITY_WINDOW)
        self.failures = 0
        self.last_success = None
        self.last_monotonic = None
        self.response_ms = None
        self.last_error = None

    def success(self, now, monotonic_now, response_ms):
        self.recent.append(True)
        self.failures = 0
        self.last_success = now
        self.last_monotonic = monotonic_now
        self.response_ms = round(response_ms)
        self.last_error = None

    def failure(self, reason):
        self.recent.append(False)
        self.failures += 1
        self.last_error = reason

    def fresh(self, monotonic_now):
        return (
            self.last_monotonic is not None
            and self.failures == 0
            and 0 <= monotonic_now - self.last_monotonic <= FRESH_SECONDS
        )

    @property
    def quality(self):
        return round(100 * sum(self.recent) / len(self.recent), 1) if self.recent else None

    def status(self, monotonic_now):
        if self.last_success is None or self.failures >= MAX_FAILURES:
            return "offline"
        if not self.fresh(monotonic_now):
            return "reconnecting"
        return "degraded" if self.quality is not None and self.quality < 85 else "online"

    def snapshot(self, monotonic_now):
        return {
            "status": self.status(monotonic_now),
            "quality": self.quality,
            "consecutive_failures": self.failures,
            "response_ms": self.response_ms,
            "last_success": self.last_success.isoformat() if self.last_success else None,
            "data_fresh": self.fresh(monotonic_now),
            "window_polls": len(self.recent),
            "last_error": self.last_error,
        }


class EnergyTracker:
    """Accumulate physical counter changes and estimates from fresh samples.

    Periods use the Home Assistant timezone, never a rolling 24-hour window.
    Persist completed totals and counter baselines, not instantaneous samples:
    a restart or communication gap must not invent unmeasured energy.
    """

    def __init__(self, stored=None):
        stored = stored if isinstance(stored, dict) else {}
        self.periods = deepcopy(stored.get("periods", {}))
        self.counter_baselines = deepcopy(stored.get("counter_baselines", {}))
        self.lifetime = deepcopy(stored.get("lifetime", {}))
        self.previous = None

    def dump(self):
        return deepcopy({
            "periods": self.periods,
            "counter_baselines": self.counter_baselines,
            "lifetime": self.lifetime,
        })

    def gap(self):
        """Don't integrate an outage or a transition with missing observations."""
        self.previous = None
        for bucket in self.periods.values():
            for metric in SAMPLED:
                if metric in bucket["values"]:
                    bucket["partial"][metric] = True

    def update(self, now, registers):
        ts = now.timestamp()
        powers = sample_powers(registers)
        previous = self.previous
        elapsed = ts - previous[0] if previous else 0
        valid_interval = previous is not None and 0 < elapsed <= MAX_SAMPLE_GAP
        if previous and not valid_interval:
            self.gap()

        for period in PERIODS:
            start = period_start(now, period)
            start_ts = start.timestamp()
            key = start.date().isoformat()
            bucket = self.periods.get(period)
            changed = bucket is None or bucket["key"] != key
            if changed:
                bucket = {"key": key, "values": {}, "partial": {}, "since": {}}
                self.periods[period] = bucket
            for metric in METRICS:
                if metric not in bucket["values"]:
                    bucket["partial"][metric] = True

            # Native lifetime counters retain increments even between HA polls.
            # Do not assign an unobserved reset / long cross-boundary gap.
            for metric, address in COUNTERS.items():
                current = register32(registers, address)
                if current is None:
                    continue
                baseline = self.counter_baselines.get(metric)
                if metric not in bucket["values"]:
                    bucket["values"][metric] = 0.0
                    bucket["since"][metric] = now.isoformat()
                    # A prior sample exactly at the period boundary provides
                    # continuous coverage; otherwise report partial data.
                    if baseline and abs(baseline["time"] - start_ts) < 0.01:
                        bucket["partial"][metric] = False
                        bucket["since"][metric] = start.isoformat()
                if baseline and current >= baseline["value"]:
                    prev_ts = baseline["time"]
                    if start_ts <= prev_ts <= ts:
                        bucket["values"][metric] += current - baseline["value"]
                    elif 0 < ts - prev_ts <= MAX_SAMPLE_GAP and prev_ts < start_ts <= ts:
                        # One short sample crosses a calendar boundary: apportion
                        # its increment rather than assign old energy to a new period.
                        fraction = (ts - start_ts) / (ts - prev_ts)
                        bucket["values"][metric] += (current - baseline["value"]) * fraction
                        if changed:
                            bucket["partial"][metric] = False
                            bucket["since"][metric] = start.isoformat()
                elif baseline:
                    bucket["partial"][metric] = True
                # The documented native daily PV counter can populate a fresh
                # installation immediately; lifetime counters handle other periods.
                if metric == "generation" and period == "day":
                    daily = register32(registers, 0x1046)
                    if daily is not None and daily <= current:
                        if daily >= bucket["values"][metric]:
                            bucket["values"][metric] = float(daily)
                            bucket["partial"][metric] = False
                            bucket["since"][metric] = start.isoformat()

            for metric in SAMPLED:
                power = powers[metric]
                if power is None:
                    if metric in bucket["values"]:
                        bucket["partial"][metric] = True
                    continue
                if metric not in bucket["values"]:
                    bucket["values"][metric] = 0.0
                    bucket["since"][metric] = now.isoformat()
                if valid_interval and previous[1][metric] is not None:
                    # Left-sample integration, counting only the portion of
                    # the elapsed interval inside the selected calendar period.
                    seconds = min(elapsed, max(0.0, ts - start_ts))
                    bucket["values"][metric] += previous[1][metric] * seconds / 3_600_000
                    if changed and previous[0] <= start_ts <= ts:
                        bucket["partial"][metric] = False
                        bucket["since"][metric] = start.isoformat()
                elif previous or not changed:
                    bucket["partial"][metric] = True

        for metric, address in COUNTERS.items():
            current = register32(registers, address)
            if current is not None:
                self.counter_baselines[metric] = {"value": current, "time": ts}

        for metric, power in powers.items():
            if power is None:
                continue
            self.lifetime.setdefault(metric, 0.0)
            if valid_interval and previous[1][metric] is not None:
                self.lifetime[metric] += previous[1][metric] * elapsed / 3_600_000
        self.previous = (ts, powers)

    def value(self, metric, period):
        if period == "total":
            return self.lifetime.get(metric)
        return self.periods.get(period, {}).get("values", {}).get(metric)

    def attributes(self, metric, period):
        if period == "total":
            return {"estimated": True, "source": "sampled power since tracking began; gaps excluded"}
        bucket = self.periods.get(period, {})
        return {
            "period_start": bucket.get("key"),
            "coverage_start": bucket.get("since", {}).get(metric),
            "partial": bucket.get("partial", {}).get(metric, True),
            "estimated": metric in SAMPLED,
        }


def runtime_hours(registers, capacity_kwh, reserve_soc):
    """Estimate hours to the user-chosen display-only reserve under current DC draw."""
    soc = registers.get(0x3023)
    battery_w = signed_register(registers, 0x3024)
    if (
        number(capacity_kwh) is None or capacity_kwh <= 0
        or number(reserve_soc) is None or not 0 <= reserve_soc <= 100
        or soc is None or not 0 <= soc <= 100
        or battery_w is None or battery_w > -20
    ):
        return None
    return capacity_kwh * max(0, soc - reserve_soc) / 100 * 1000 / -battery_w

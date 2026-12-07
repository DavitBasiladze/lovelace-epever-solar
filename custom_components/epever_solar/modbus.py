"""Modbus communication with Epever HP hybrid inverters."""

from __future__ import annotations

from typing import Any

from pymodbus import FramerType
from pymodbus.client import ModbusTcpClient

from .const import (
    ENERGY_BLOCKS,
    INIT_SEQUENCE,
    LIVE_COUNT,
    LIVE_START,
    MODE_COUNT,
    MODE_FIELDS,
    MODE_OPTIONS,
    MODE_START,
)


def _read(client: ModbusTcpClient, address: int, count: int, unit_id: int) -> list[int]:
    """Read a short input-register block or raise on a missing response."""
    values: list[int] = []
    for offset in range(0, count, 16):
        size = min(16, count - offset)
        result = client.read_input_registers(
            address=address + offset, count=size, device_id=unit_id
        )
        if result.isError() or len(result.registers) < size:
            raise ConnectionError(f"No Modbus response for 0x{address + offset:04X}")
        values.extend(result.registers[:size])
    return values


def _read_optional(
    client: ModbusTcpClient, address: int, count: int, unit_id: int
) -> list[int] | None:
    """Read optional data in supported-size blocks; missing blocks stay unknown."""
    values: list[int] = []
    try:
        for offset in range(0, count, 16):
            size = min(16, count - offset)
            result = client.read_input_registers(
                address=address + offset, count=size, device_id=unit_id
            )
            if result.isError() or len(result.registers) < size:
                return None
            values.extend(result.registers[:size])
    except Exception:
        return None
    return values


def read_snapshot(host: str, port: int, unit_id: int = 1) -> dict[str, Any]:
    """Read live measurements, available energy totals, and mode settings."""
    client = ModbusTcpClient(
        host=host, port=port, timeout=3, retries=1, framer=FramerType.RTU
    )
    try:
        if not client.connect():
            raise ConnectionError(f"Could not connect to {host}:{port}")
        client.send(INIT_SEQUENCE)

        registers = dict(enumerate(_read(client, LIVE_START, LIVE_COUNT, unit_id), LIVE_START))
        for address, count in ENERGY_BLOCKS:
            values = _read_optional(client, address, count, unit_id)
            if values is not None:
                registers.update(enumerate(values, address))

        modes: dict[int, int] = {}
        for offset in range(0, MODE_COUNT, 16):
            result = client.read_holding_registers(
                address=MODE_START + offset,
                count=min(16, MODE_COUNT - offset),
                device_id=unit_id,
            )
            if not result.isError() and len(result.registers) >= min(16, MODE_COUNT - offset):
                modes.update(enumerate(result.registers, MODE_START + offset))
        return {"registers": registers, "modes": modes}
    finally:
        client.close()


def validate_device(host: str, port: int, unit_id: int) -> bool:
    """Return true when the HP live register block answers."""
    data = read_snapshot(host, port, unit_id)
    return LIVE_START in data["registers"]


def write_mode(host: str, port: int, unit_id: int, field: str, value: int) -> None:
    """Write one supported mode, preserving adjacent settings, then verify it."""
    if field not in MODE_FIELDS or value not in MODE_OPTIONS[field].values():
        raise ValueError("Unsupported Epever setting")

    address, shift, width = MODE_FIELDS[field]
    mask = ((1 << width) - 1) << shift
    client = ModbusTcpClient(
        host=host, port=port, timeout=3, retries=1, framer=FramerType.RTU
    )
    try:
        if not client.connect():
            raise ConnectionError(f"Could not connect to {host}:{port}")
        client.send(INIT_SEQUENCE)
        result = client.read_holding_registers(address=address, count=1, device_id=unit_id)
        if result.isError() or not result.registers:
            raise ConnectionError(f"Could not read setting 0x{address:04X}")
        current = result.registers[0]
        updated = (current & ~mask) | (value << shift)
        if updated == current:
            return
        result = client.write_registers(address=address, values=[updated], device_id=unit_id)
        if result.isError():
            raise ConnectionError(f"The inverter rejected setting 0x{address:04X}")
        result = client.read_holding_registers(address=address, count=1, device_id=unit_id)
        if result.isError() or not result.registers or (result.registers[0] & mask) != (updated & mask):
            raise ConnectionError(f"Could not verify setting 0x{address:04X}")
    finally:
        client.close()

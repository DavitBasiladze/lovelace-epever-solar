"""Wire-level regression tests using an in-process Epever adapter simulator."""

import importlib
import socketserver
import struct
import sys
import threading
import time
import types
import unittest
from pathlib import Path
from unittest.mock import patch

# Load the transport in isolation: these tests do not need Home Assistant.
package_name = "_epever_transport_test"
package = types.ModuleType(package_name)
package.__path__ = [
    str(Path(__file__).resolve().parents[1] / "custom_components" / "epever_solar")
]
sys.modules[package_name] = package
modbus = importlib.import_module(f"{package_name}.modbus")
const = importlib.import_module(f"{package_name}.const")

def crc(data):
    """Modbus RTU CRC in wire byte order."""
    value = 0xFFFF
    for byte in data:
        value ^= byte
        for _ in range(8):
            value = (value >> 1) ^ (0xA001 if value & 1 else 0)
    return struct.pack("<H", value)


class AdapterHandler(socketserver.StreamRequestHandler):
    """Require the real four-byte dongle preamble; accept only verified frames."""

    def handle(self):
        self.connection.settimeout(5)
        preamble = self.rfile.read(4)
        if not preamble:
            return
        if preamble != const.INIT_SEQUENCE:
            self.server.errors.append(f"invalid handshake {preamble.hex()}")
            return
        self.server.handshakes.append(time.monotonic())
        first = True
        while True:
            header = self.rfile.read(6)
            if not header:
                return
            unit, function, address, count = struct.unpack(">BBHH", header)
            if first:
                self.server.first_requests.append(time.monotonic())
                first = False
            self.server.requests.append((unit, function, address, count))
            if function in (3, 4):
                if self.rfile.read(2) != crc(header):
                    self.server.errors.append("invalid read CRC")
                    return
                source = self.server.holding if function == 3 else self.server.inputs
                payload = bytes([unit, function, 2 * count]) + struct.pack(
                    f">{count}H", *(source.get(i, 0) for i in range(address, address + count))
                )
            elif function == 16:
                length = self.rfile.read(1)
                data = self.rfile.read(length[0])
                if self.rfile.read(2) != crc(header + length + data):
                    self.server.errors.append("invalid write CRC")
                    return
                if count != 1 or length != b"\x02":
                    self.server.errors.append("unexpected write size")
                    return
                value = struct.unpack(">H", data)[0]
                self.server.writes.append((unit, address, value))
                if not self.server.ignore_write:
                    self.server.holding[address] = value
                payload = header
            else:
                self.server.errors.append(f"unexpected function {function}")
                return
            self.wfile.write(payload + crc(payload))
            self.wfile.flush()


class Adapter(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

    def __init__(self):
        super().__init__(("127.0.0.1", 0), AdapterHandler)
        self.handshakes = []
        self.first_requests = []
        self.requests = []
        self.writes = []
        self.errors = []
        self.inputs = {0x3000: 1234, 0x3021: 523, 0x1057: 841}
        self.holding = {0x90C8: 0xA53F, 0x90CE: 0x1234}
        self.ignore_write = False


class ModbusCompatibilityTests(unittest.TestCase):
    def setUp(self):
        self.adapter = Adapter()
        self.host, self.port = self.adapter.server_address
        self.thread = threading.Thread(target=self.adapter.serve_forever, kwargs={"poll_interval": 0.01}, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.adapter.shutdown()
        self.adapter.server_close()
        self.thread.join(timeout=2)
        self.assertEqual(self.adapter.errors, [])

    def test_polling_interval_is_three_seconds(self):
        self.assertEqual(const.SCAN_INTERVAL.total_seconds(), 3)

    def test_snapshot_preserves_measurements_and_read_only_polling(self):
        result = modbus.read_snapshot(self.host, self.port, unit_id=7)
        self.assertEqual(result["registers"][0x3021], 523)
        self.assertEqual(result["registers"][0x1057], 841)
        self.assertEqual(result["modes"][0x90C8], 0xA53F)
        expected_reads = [
            (7, 4, address, min(16, const.LIVE_START + const.LIVE_COUNT - address))
            for address in range(const.LIVE_START, const.LIVE_START + const.LIVE_COUNT, 16)
        ]
        expected_reads += [
            (7, 4, address + offset, min(16, count - offset))
            for address, count in const.ENERGY_BLOCKS
            for offset in range(0, count, 16)
        ]
        expected_reads.append((7, 3, const.MODE_START, const.MODE_COUNT))
        self.assertEqual(self.adapter.requests, expected_reads)
        self.assertEqual(self.adapter.writes, [])
        self.assertEqual(len(self.adapter.handshakes), 1)

    def test_optional_register_exception_and_malformed_frame(self):
        from unittest.mock import Mock
        client = Mock()
        client.read_input_registers.return_value = types.SimpleNamespace(
            function_code=0x84, exception_code=2, isError=lambda: True
        )
        self.assertIsNone(modbus._read_optional(client, 0x1000, 2, 1))
        client.read_input_registers.return_value.exception_code = 6
        with self.assertRaises(ConnectionError):
            modbus._read_optional(client, 0x1000, 2, 1)
        client.read_input_registers.return_value = types.SimpleNamespace(
            function_code=4, registers=[1], isError=lambda: False
        )
        with self.assertRaises(ConnectionError):
            modbus._read_optional(client, 0x1000, 2, 1)
        client.read_input_registers.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            modbus._read_optional(client, 0x1000, 2, 1)

    def test_handshake_once_per_connection_and_pause(self):
        client = modbus.EpeverClient(self.host, self.port)
        try:
            with patch.object(modbus.time, "sleep", wraps=time.sleep) as pause:
                self.assertTrue(client.connect())
                self.assertTrue(client.connect())
                self.assertEqual(client.read_input_registers(address=0x3000, count=1, device_id=7).registers, [1234])
                client.close()
                self.assertTrue(client.connect())
                self.assertEqual(client.read_input_registers(address=0x3000, count=1, device_id=7).registers, [1234])
            self.assertEqual([c.args for c in pause.call_args_list].count((0.25,)), 2)
            self.assertEqual(len(self.adapter.handshakes), 2)
            self.assertEqual(self.adapter.requests, [(7, 4, 0x3000, 1)] * 2)
        finally:
            client.close()

    def test_failed_handshake_closes_connection(self):
        client = modbus.EpeverClient(self.host, self.port)
        try:
            with patch.object(client, "read_input_registers", side_effect=OSError("init failed")):
                with self.assertRaises(OSError):
                    client.connect()
            self.assertFalse(client.connected)
            self.assertTrue(client.connect())
            self.assertEqual(client.read_input_registers(address=0x3000, count=1, device_id=7).registers, [1234])
        finally:
            client.close()

    def test_mode_controls_write_and_verify_only_existing_registers(self):
        for field, option in [
            ("charging_mode", "Utility and Solar"),
            ("discharging_mode", "PV-Battery-Bypass"),
            ("charge_control_mode", "SOC"),
        ]:
            with self.subTest(field=field):
                address, shift, width = const.MODE_FIELDS[field]
                mask = ((1 << width) - 1) << shift
                before = self.adapter.holding[address]
                value = const.MODE_OPTIONS[field][option]
                expected = (before & ~mask) | (value << shift)
                start = len(self.adapter.requests)
                modbus.write_mode(self.host, self.port, 7, field, value)
                self.assertEqual(self.adapter.holding[address], expected)
                self.assertEqual(self.adapter.requests[start:], [
                    (7, 3, address, 1), (7, 16, address, 1), (7, 3, address, 1)
                ])
                self.assertEqual(self.adapter.writes[-1], (7, address, expected))
                # Selecting the already-active option must not write again.
                count = len(self.adapter.writes)
                modbus.write_mode(self.host, self.port, 7, field, value)
                self.assertEqual(len(self.adapter.writes), count)

    def test_write_readback_failure_remains_an_error(self):
        self.adapter.ignore_write = True
        with self.assertRaisesRegex(ConnectionError, "Could not verify"):
            modbus.write_mode(self.host, self.port, 7, "charging_mode", 2)
        self.assertEqual(len(self.adapter.writes), 1)

    def test_unsupported_mode_does_not_connect(self):
        with self.assertRaises(ValueError):
            modbus.write_mode(self.host, self.port, 7, "charging_mode", 999)
        self.assertEqual(self.adapter.handshakes, [])
        self.assertEqual(self.adapter.writes, [])


if __name__ == "__main__":
    unittest.main()

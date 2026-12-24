"""Deterministic software replay. No serial port, models or hardware required."""
import sys
from pathlib import Path

from cabinet.telemetry import DEMO
from cabinet.stream import TelemetryStream
from vitaseeker.timeline import Timeline
from vitaseeker.cadence import trace

sys.path.insert(0, str(Path(__file__).parent / 'esp-hi'))
from voice import Receiver, packetize_pcm16


def main():
    # Patterned bytes exercise the frame boundaries without any recorded audio.
    data = bytes(range(256)) * 4
    wire = b''.join(packetize_pcm16(data))
    rx = Receiver()
    parts = []
    for start in range(0, len(wire), 53):
        parts.extend(rx.feed(wire[start:start+53]))
    parts.extend(rx.finish())
    if b''.join(parts) != data:
        raise RuntimeError('reconstructed data differs')
    # Ideal 8N1 line budget at 1 Mbit/s, not a board measurement.
    print('ESP-Hi | one-byte cast:', len(data) % 256,
          '| framed bytes:', len(wire), '| wire time (ms):', len(wire) * 10 / 1000)
    print('ESP-Hi | payload sizes:', [len(p) for p in parts], '| recovered:', len(data))

    telemetry = TelemetryStream()
    telemetry.feed(b'broken\r\n' + DEMO[:12])
    record, = telemetry.feed(DEMO[12:])
    telemetry.finish()
    print('Cabinet | malformed:', telemetry.malformed, '| recovered:', telemetry.accepted)
    print('Cabinet | score:', record['rs'], '| level:', record['lv'], '| source:', record['sc'])

    for times in ([0, 100, 200, 300, 400], [0, 100, 400, 500, 600]):
        gate = Timeline()
        triggers = [t for t in times if gate.update(t, 0.83, ['vision', 'radar'])]
        print('VitaSeeker | timestamps:', times, '| first indication (ms):', triggers[0])

    for period in (100, 600):
        streak = [count for _, count, _ in trace((0, period, 2*period))]
        print('VitaSeeker | period (ms):', period, '| gap limit: 150 | streak:', streak)


if __name__ == '__main__':
    main()

"""Deterministic software replay. No serial port, models or hardware required."""
import sys
from pathlib import Path

from cabinet.telemetry import DEMO
from cabinet.stream import TelemetryStream
from vitaseeker.timeline import Timeline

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


if __name__ == '__main__':
    main()

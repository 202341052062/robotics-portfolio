"""Compare the C encoder with the independent Python receiver in voice.py."""
from pathlib import Path
import subprocess
import sys

from voice import Receiver, packetize_pcm16

SIZES = (2, 252, 254, 256, 508, 510, 1024, 4096)


def check(wire):
    source = bytes(range(256)) * 16
    expected = [part for n in SIZES for part in packetize_pcm16(source[:n])]
    if wire != b''.join(expected):
        raise ValueError('C and Python encoders disagree')
    for step in (1, 53, 258, len(wire)):
        rx = Receiver(collect_stats=True)
        parts = []
        for start in range(0, len(wire), step):
            parts.extend(rx.feed(wire[start:start+step]))
        parts.extend(rx.finish())
        if parts != [frame[3:-1] for frame in expected]:
            raise ValueError(f'unexpected frame boundary with step {step}')
        if b''.join(parts) != b''.join(source[:n] for n in SIZES):
            raise ValueError('payload changed')
        stats = rx.stats
        if stats.valid_frames != len(parts) or any((stats.noise_bytes, stats.crc_failures,
                stats.invalid_lengths, stats.trailing_fragments)):
            raise ValueError(f'unexpected receiver counters: {stats}')
    print(f'C -> UART -> Python: {len(SIZES)} buffers, {len(expected)} frames, 4 chunk sizes')


if __name__ == '__main__':
    binary = Path(sys.argv[1]).resolve(strict=True)
    check(subprocess.check_output([str(binary)], timeout=10))

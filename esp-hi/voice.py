"""Desktop model of the ESP-Hi audio uplink, with explicit stream boundaries."""
from dataclasses import dataclass

SYNC = b'\xaa\x55'
MAX_PAYLOAD = 255
PCM_CHUNK = MAX_PAYLOAD - (MAX_PAYLOAD % 2)


def crc8(data):
    value = 0
    for byte in data:
        value ^= byte
        for _ in range(8):
            value = ((value << 1) ^ (7 if value & 128 else 0)) & 255
    return value


def encode(pcm):
    if not 1 <= len(pcm) <= MAX_PAYLOAD:
        raise ValueError('length must fit one nonzero byte')
    body = bytes([len(pcm)]) + pcm
    return SYNC + body + bytes([crc8(body)])


def packetize_pcm16(pcm):
    """Split a complete 16-bit mono sample buffer at sample boundaries."""
    if len(pcm) % 2:
        raise ValueError('incomplete 16-bit sample')
    for start in range(0, len(pcm), PCM_CHUNK):
        yield encode(pcm[start:start+PCM_CHUNK])



# 作品集整理阶段新增。可选统计，字段口径见 README。
@dataclass
class ReceptionStats:
    valid_frames: int = 0
    crc_failures: int = 0
    invalid_lengths: int = 0
    noise_bytes: int = 0
    trailing_fragments: int = 0


class Receiver:
    def __init__(self, *, collect_stats=False):
        self.buf = bytearray()
        self.stats = ReceptionStats() if collect_stats else None
        self._covered = 0

    def feed(self, data):
        """Accept an arbitrary UART chunk. Retain incomplete frames."""
        self.buf.extend(data)
        return self._scan(final=False)

    def finish(self):
        """Recover complete frames and drop partial bytes at end of capture."""
        return self._scan(final=True)

    def _scan(self, final):
        frames = []
        pos = 0

        buf, stats = self.buf, self.stats
        # Exclusive end of bytes already attributed to a candidate frame.
        covered = self._covered
        while True:
            start = buf.find(SYNC, pos)
            if start < 0:
                keep = pos < len(buf) and buf.endswith(SYNC[:1])
                stop = len(buf) - int(keep)
                if stats:
                    stats.noise_bytes += max(0, stop - max(covered, pos))
                    if final and keep and stop >= covered:
                        stats.trailing_fragments += 1
                pos = stop
                break
            if stats:
                stats.noise_bytes += max(0, start - max(covered, pos))
            pos = start
            size = buf[start+2] if start+2 < len(buf) else None
            if size == 0:
                if stats:
                    stats.invalid_lengths += 1
                pos = start + 3
                covered = max(covered, pos)
                continue
            end = start + 3 + (size or 0)
            if end >= len(buf):
                if not final:
                    break
                if stats:
                    stats.trailing_fragments += 1
                covered = len(buf)
                pos = start + 2
                continue
            covered = max(covered, end + 1)
            if crc8(buf[start+2:end]) == buf[end]:
                if stats:
                    stats.valid_frames += 1
                frames.append(bytes(buf[start+3:end]))
                pos = end + 1
            else:
                if stats:
                    stats.crc_failures += 1
                pos = start + 2
        if final:
            buf.clear()
            self._covered = 0
        else:
            del buf[:pos]
            self._covered = max(0, covered - pos)
        return frames

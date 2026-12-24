"""Regression cases added while reviewing the project archive."""
import sys
import unittest
from pathlib import Path
from random import Random

from cabinet.telemetry import DEMO, decode
from vitaseeker.replay import Gate
from vitaseeker.timeline import Timeline

for folder in ('esp-hi', 'dual-arm'):
    sys.path.insert(0, str(Path(__file__).parent / folder))
from calibration import fit
from voice import Receiver, packetize_pcm16, encode


class AudioTests(unittest.TestCase):
    def test_adc_chunk_sizes(self):
        for n in (0, 2, 254, 256, 512, 1024, 4096):
            data = Random(n).randbytes(n)
            stream = b''.join(packetize_pcm16(data))
            parts = Receiver().feed(stream)
            self.assertTrue(all(0 < len(x) <= 254 and len(x) % 2 == 0 for x in parts))
            self.assertEqual(b''.join(parts), data)
        with self.assertRaises(ValueError):
            list(packetize_pcm16(b'abc'))

    def test_partial_end(self):
        rx = Receiver()
        self.assertEqual(rx.feed(b'\xaa\x55\xff' + encode(b'good')), [])
        self.assertEqual(rx.finish(), [b'good'])
        self.assertEqual(rx.finish(), [])

    def test_inner_sync_does_not_break_large_frames(self):
        rx = Receiver()
        data = b'abc' + encode(b'inner') + b'\xaa\x55'
        packet = encode(data)
        for byte in packet[:-1]:
            self.assertEqual(rx.feed(bytes([byte])), [])
        self.assertEqual(rx.feed(packet[-1:]), [data])

    def test_chunked_round_trip(self):
        rng = Random(457)
        pcm = rng.randbytes(32000)
        stream = b''.join(packetize_pcm16(pcm))
        rx, pieces = Receiver(), []
        while stream:
            n = rng.randint(1, 220)
            pieces.extend(rx.feed(stream[:n]))
            stream = stream[n:]
            self.assertLess(len(rx.buf), 259)
        self.assertEqual(b''.join(pieces), pcm)

    def test_drop_unfinished_header(self):
        rx = Receiver()
        rx.feed(b'noise\xaa')
        self.assertFalse(rx.finish())
        self.assertFalse(rx.feed(encode(b'no')[1:]))


class SensorTests(unittest.TestCase):
    def test_no_duplicate_or_unknown_modalities(self):
        for sensors in (['camera','VISION'], ['radar','bad'], 'audio', None,
                        ['microphone', 'audio'], ['', 'camera']):
            gate = Gate()
            for _ in range(4):
                self.assertFalse(gate.update(0.99, sensors))

    def test_bad_confidence_clears_history(self):
        for score in (None, True, '1', -1, float('nan'), float('inf'), 1.01):
            gate = Gate()
            for x in (1, 1, score, 1, 1):
                self.assertFalse(gate.update(x, ['radar', 'vision']))

    def test_gap_endpoint(self):
        for time, expected in ((300, True), (301, False)):
            t = Timeline()
            states = [t.update(n, .8, ['camera','audio']) for n in (0,150,time)]
            self.assertEqual(states, [False,False,expected])

    def test_invalid_time_cannot_advance_clock(self):
        t = Timeline()
        for time in (True, -1, float('nan'), 0.5):
            self.assertRaises(ValueError, t.update, time, .9, ['vision','audio'])
        self.assertIsNone(t.last)

    def test_telemetry_flags(self):
        for field, value in [(b'd=0',b'd=2'),(b'a=2',b'a=101'),(b's=8',b's=200'),
                             (b'fn=0',b'fn=3'), (b'h=58.0',b'h=101.0')]:
            self.assertRaises(ValueError, decode, DEMO.replace(field, value))
        self.assertEqual(decode(DEMO.replace(b'lk=1',b'lk=2'))['lk'],2)

    def test_invalid_alignment(self):
        nan = float('nan')
        pairs = [(0,0,0,0), (3,0,3,0), (0,3,0,3)]
        self.assertRaises(ValueError, fit(pairs), nan, 0)
        self.assertRaises(ValueError, fit, [(0,nan,1,0), *pairs[1:]])

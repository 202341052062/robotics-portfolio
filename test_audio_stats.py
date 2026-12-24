"""作品集整理阶段新增。合成串口流的边界与计数测试。"""
import sys
import unittest
from dataclasses import astuple
from pathlib import Path
from random import Random

sys.path.insert(0, str(Path(__file__).parent / 'esp-hi'))
from voice import Receiver, SYNC, encode


def replay(chunks):
    receiver = Receiver(collect_stats=True)
    result = []
    for chunk in chunks:
        result.extend(receiver.feed(chunk))
        result.extend(receiver.feed(b''))
    result.extend(receiver.finish())
    result.extend(receiver.finish())
    return result, astuple(receiver.stats)


class StatisticsTests(unittest.TestCase):
    def test_every_partition(self):
        nested = b'x' + encode(b'inner') + SYNC
        bad = bytearray(encode(b'bad'))
        bad[-1] ^= 1
        wire = (b'noise' + encode(nested) + SYNC + b'\x00' + bad +
                b'!!' + SYNC + b'\xff' + encode(b'ok'))
        expected = ([nested, b'ok'], (2, 1, 1, 7, 1))
        self.assertEqual(replay([wire]), expected)
        self.assertEqual(replay(bytes([b]) for b in wire), expected)
        for cut in range(len(wire)+1):
            self.assertEqual(replay([wire[:cut], wire[cut:]]), expected)
        rng = Random(2027)
        chunks = []
        while wire:
            size = rng.randint(1, 7)
            chunks.append(wire[:size])
            wire = wire[size:]
        self.assertEqual(replay(chunks), expected)

    def test_delay_and_finish(self):
        rx = Receiver(collect_stats=True)
        rx.feed(SYNC+b'\x00')
        self.assertEqual(rx.stats.invalid_lengths, 1)
        rx.feed(SYNC+b'\x08abc')
        self.assertEqual(rx.stats.trailing_fragments, 0)
        rx.finish()
        rx.finish()
        self.assertEqual(astuple(rx.stats), (0, 0, 1, 0, 1))
        for tail in (b'\xaa', SYNC, SYNC+b'\x01x'):
            self.assertEqual(replay([b'12', tail]), ([], (0, 0, 0, 2, 1)))

    def test_overlap_across_corrupt_crc(self):
        # The high byte of the next sync is also the incorrect CRC byte.
        wire = SYNC + b'\x01x' + encode(b'next')
        for i in range(len(wire)+1):
            self.assertEqual(replay([wire[:i], wire[i:]]),
                             ([b'next'], (1, 1, 0, 0, 0)))

    def test_default_and_reuse(self):
        self.assertIsNone(Receiver().stats)
        rx = Receiver(collect_stats=True)
        for n in (1, 2):
            self.assertEqual(rx.feed(encode(b'z')), [b'z'])
            rx.finish()
            self.assertEqual(rx.stats.valid_frames, n)

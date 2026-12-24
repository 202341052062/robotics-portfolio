import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent / 'esp-hi'))
from voice import crc8, encode, Receiver
from vitaseeker.replay import Gate, parse_k210


class ProtocolTests(unittest.TestCase):
    def test_reference(self):
        self.assertEqual(crc8(b'123456789'), 0xF4)

    def test_boundaries(self):
        for size in (0, 256, 1024):
            self.assertRaises(ValueError, encode, bytes(size))
        data = bytes(range(255))
        self.assertEqual(Receiver().feed(encode(data)), [data])

    def test_all_splits(self):
        packet = encode(b'abc') + encode(b'\xaa\x55')
        for i in range(len(packet)+1):
            rx = Receiver()
            self.assertEqual(rx.feed(packet[:i])+rx.feed(packet[i:]), [b'abc', b'\xaa\x55'])

    def test_recovery(self):
        bad = bytearray(encode(b'bad'))
        bad[-1] ^= 1
        self.assertEqual(Receiver().feed(b'\xaa\x55\x00'+bad+b'\xaa'+encode(b'x')), [b'x'])

    def test_observation(self):
        self.assertEqual(parse_k210(b'160,120,F\n'), (160, 120, 'F'))
        for line in [b'Hello', b'320,120,F\n', b'0,240,R\n', b'1,2,X\n']:
            self.assertRaises(ValueError, parse_k210, line)

    def test_gate_reset(self):
        gate = Gate()
        both = ['vision', 'radar']
        self.assertEqual([gate.update(x, both) for x in [.9,.75,.8,.9,.8]], [False]*4+[True])
        self.assertFalse(gate.update(.99, ['vision']*2))
        self.assertFalse(gate.update(float('nan'), both))

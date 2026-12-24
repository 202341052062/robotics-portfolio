import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent / 'esp-hi'))
sys.path.insert(0, str(Path(__file__).parent / 'dual-arm'))
from camera import crc16, pixels
from calibration import fit
from cabinet.telemetry import decode, DEMO
from arena.controller import plan, sample
from vitaseeker.timeline import Timeline


class SystemTests(unittest.TestCase):
    def test_telemetry(self):
        self.assertEqual(decode(DEMO)['rs'], 55)
        for bad in (DEMO[:-1], DEMO.replace(b'lv=1', b'lv=0'),
                    DEMO.replace(b'sc=6', b'sc=11'), DEMO.replace(b'fn=', b'lk=')):
            self.assertRaises(ValueError, decode, bad)

    def test_levels(self):
        for score, level in [(34,0), (35,1), (64,1), (65,2), (100,2)]:
            pair = f'lv={level},rs={score}'.encode()
            self.assertEqual(decode(DEMO.replace(b'lv=1,rs=55', pair))['lv'], level)

    def test_camera(self):
        self.assertEqual(crc16(b'123456789'), 0x4B37)
        frame = b'\xdd\x33\x09\x00' + b'123456789\x37\x4b'
        self.assertEqual(pixels(frame), b'123456789')
        self.assertRaises(ValueError, pixels, frame, 8)
        for bad in (frame[1:], frame[:-1], frame[:-1]+b'\x00', frame+b'!'):
            self.assertRaises(ValueError, pixels, bad)

    def test_gap(self):
        t = Timeline()
        flags = [t.update(i, .9, ['camera', 'audio']) for i in [0,100,400,500,600]]
        self.assertEqual(flags, [False,False,False,False,True])
        self.assertRaises(ValueError, t.update, 600, .9, ['camera','audio'])
        self.assertRaises(ValueError, t.update, 400, .9, ['camera','audio'])

    def test_transform(self):
        project = fit([(0,0,10,20),(100,0,30,20),(0,50,10,50)])
        self.assertEqual(project(25,25), (15,35))
        self.assertRaises(ValueError, project, 100,50)
        self.assertRaises(ValueError, fit, [(0,0,0,0)]*3)

    def test_motion(self):
        base = plan(1,0,'base')
        self.assertEqual(sample(base,149),(-1023,-1023))
        self.assertEqual(sample(base,150),(800,-800))
        self.assertEqual(sample(base,320),(0,0))
        self.assertEqual(sample(plan(1,1,'pi'),200),(-850,850))
        self.assertEqual(sample(plan(0,0,'pi'),0),(0,0))


# 作品集整理阶段新增。避免异常输入被误判为有效坐标或停车指令。
class NumericBoundaryTests(unittest.TestCase):
    def test_transform_huge_finite_values(self):
        # Finite inputs can still overflow when subtracting two coordinates.
        project = fit([(0, 0, -1e308, 0), (1, 0, 1e308, 0), (0, 1, 0, 1)])
        with self.assertRaises(ValueError):
            project(.5, .25)

    def test_motion_invalid_time(self):
        sequence = plan(1, 0, 'base')
        for value in (float('nan'), float('inf'), -1, True):
            with self.subTest(value=value), self.assertRaises(ValueError):
                sample(sequence, value)
        self.assertEqual(sample(sequence, 149.5), (-1023, -1023))

    def test_numeric_crc_and_lengths(self):
        # 0x80 and 0xff must stay binary during image framing.
        data = bytes(range(256))
        wire = b'\xdd\x33' + len(data).to_bytes(2, 'little') + data + crc16(data).to_bytes(2, 'little')
        self.assertEqual(pixels(wire, 256), data)
        for changed in (wire[:2] + b'\x00\x00' + wire[4:], wire[:7]+b'\x00'+wire[8:]):
            with self.assertRaises(ValueError):
                pixels(changed)

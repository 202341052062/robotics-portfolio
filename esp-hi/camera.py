import struct


def crc16(data):
    value = 0xFFFF
    for b in data:
        value ^= b
        for _ in range(8):
            value = (value >> 1) ^ (0xA001 if value & 1 else 0)
    return value


def pixels(packet, capacity=224*224):
    if len(packet) < 7 or packet[:2] != b'\xdd\x33':
        raise ValueError('invalid image header')
    count, = struct.unpack_from('<H', packet, 2)
    if not 1 <= count <= capacity or len(packet) != count + 6:
        raise ValueError('invalid image size')
    data = packet[4:-2]
    if crc16(data) != int.from_bytes(packet[-2:], 'little'):
        raise ValueError('CRC mismatch')
    return data

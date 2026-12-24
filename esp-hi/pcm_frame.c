#include "pcm_frame.h"
#include <string.h>

static uint8_t crc8(const uint8_t *bytes, size_t count)
{
    uint8_t crc = 0;
    for (size_t i = 0; i < count; ++i) {
        crc ^= bytes[i];
        for (unsigned bit = 0; bit < 8; ++bit)
            crc = (uint8_t)((crc << 1) ^ ((crc & 0x80) ? 0x07 : 0));
    }
    return crc;
}

pcm_status pcm_frame(const uint8_t *src, size_t remaining,
                     uint8_t *dst, size_t capacity,
                     size_t *consumed, size_t *written)
{
    if (!consumed || !written || consumed == written) return PCM_BAD_INPUT;
    *consumed = *written = 0;
    if (!src || !dst || !remaining || remaining % 2) return PCM_BAD_INPUT;
    /* Narrow only after bounding the chunk. The full input may exceed 255. */
    const size_t n = remaining > PCM_MAX_CHUNK ? PCM_MAX_CHUNK : remaining;
    if (capacity < n + 4) return PCM_NO_ROOM;
    dst[0] = 0xaa;
    dst[1] = 0x55;
    dst[2] = (uint8_t)n;
    memcpy(dst + 3, src, n);
    dst[n + 3] = crc8(dst + 2, n + 1);
    *consumed = n;
    *written = n + 4;
    return PCM_OK;
}

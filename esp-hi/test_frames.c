/* Binary fixture for a desktop test. Only patterned bytes, no recordings. */
#include "pcm_frame.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif

static void boundaries(void)
{
    uint8_t in[256] = {0};
    uint8_t buf[PCM_FRAME_CAP], prior[PCM_FRAME_CAP];
    size_t used = 1, sent = 1;
    memset(buf, 0x5a, sizeof buf);
    memcpy(prior, buf, sizeof buf);
    assert(pcm_frame(NULL, 2, buf, sizeof buf, &used, &sent) == PCM_BAD_INPUT);
    assert(pcm_frame(in, 0, buf, sizeof buf, &used, &sent) == PCM_BAD_INPUT);
    assert(pcm_frame(in, 255, buf, sizeof buf, &used, &sent) == PCM_BAD_INPUT);
    assert(pcm_frame(in, 2, buf, sizeof buf, &used, &used) == PCM_BAD_INPUT);
    assert(pcm_frame(in, 256, buf, sizeof buf - 1, &used, &sent) == PCM_NO_ROOM);
    assert(used == 0 && sent == 0 && memcmp(buf, prior, sizeof buf) == 0);
    assert(pcm_frame(in, 256, buf, sizeof buf, &used, &sent) == PCM_OK);
    assert(used == 254 && sent == 258 && buf[2] == 254);
    assert(pcm_frame(in, 2, buf, 6, &used, &sent) == PCM_OK);
    assert(used == 2 && sent == 6 && buf[2] == 2);
}

int main(void)
{
#ifdef _WIN32
    if (_setmode(_fileno(stdout), _O_BINARY) == -1) return 1;
#endif
    boundaries();
    uint8_t src[4096], dst[PCM_FRAME_CAP];
    const size_t sizes[] = {2, 252, 254, 256, 508, 510, 1024, 4096};
    for (size_t i = 0; i < sizeof src; ++i) src[i] = (uint8_t)i;
    for (size_t i = 0; i < sizeof sizes / sizeof sizes[0]; ++i) {
        size_t offset = 0;
        while (offset < sizes[i]) {
            size_t used, written;
            if (pcm_frame(src + offset, sizes[i] - offset, dst, sizeof dst,
                          &used, &written) != PCM_OK) return 1;
            if (fwrite(dst, 1, written, stdout) != written) return 1;
            offset += used;
        }
    }
    return fflush(stdout) || ferror(stdout);
}

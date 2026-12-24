#ifndef PCM_FRAME_H
#define PCM_FRAME_H
#include <stddef.h>
#include <stdint.h>

/* Host-side reconstruction of the framing layer. Input is already PCM16.
 * The caller owns all buffers. No ADC conversion or UART I/O here. */
enum { PCM_MAX_CHUNK = 254, PCM_FRAME_CAP = PCM_MAX_CHUNK + 4 };
typedef enum { PCM_OK, PCM_BAD_INPUT, PCM_NO_ROOM } pcm_status;

/* Build one frame. Advance the input cursor by *consumed only after
 * the whole output has been written. Use separate input/output storage.
 * Failure leaves the byte buffer unchanged and both counts at zero
 * when valid, distinct count pointers were supplied. */
pcm_status pcm_frame(const uint8_t *src, size_t remaining,
                     uint8_t *dst, size_t capacity,
                     size_t *consumed, size_t *written);
#endif

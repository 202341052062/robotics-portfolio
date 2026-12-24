#include "kalman_filter.h"
#include <assert.h>
#include <math.h>
#include <stdio.h>

int main(void) {
    kalman_1d_t k;
    const float dt = 0.005f;
    kalman_filter_init(&k, dt, KALMAN_Q_ANGLE, KALMAN_Q_BIAS, KALMAN_R_MEASURE);
    // Stationary tilt, constant gyro bias, alternating measurement noise.
    for (int i = 0; i < 2000; i++) {
        float a = kalman_filter_update(&k, 12.0f + (i % 2 ? 0.2f : -0.2f), 0.8f, dt);
        assert(isfinite(a));
        assert(fabsf(k.P_01 - k.P_10) < 1e-5f);
    }
    printf("angle=%.3f deg, bias=%.3f deg/s\n", k.angle, k.bias);
    assert(fabsf(k.angle - 12) < 0.1f);
    assert(fabsf(k.bias - 0.8f) < 0.1f);
    const float previous = k.angle;
    const float variance = k.P_00;
    assert(kalman_filter_update(&k, 30.0f, 10.0f, 0.0f) == previous);
    assert(kalman_filter_update(&k, 30.0f, 10.0f, -dt) == previous);
    assert(kalman_filter_update(&k, NAN, 10.0f, dt) == previous);
    assert(kalman_filter_update(&k, 30.0f, INFINITY, dt) == previous);
    assert(k.P_00 == variance);
    const float jitter = 0.00505f;
    kalman_filter_predict(&k, 0.8f, jitter);
    assert(k.dt == jitter);
    return 0;
}

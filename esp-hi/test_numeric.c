/* 作品集整理阶段新增。先复现错误参数修改内部状态的问题。 */
#include "kalman_filter.h"
#include <assert.h>
#include <float.h>
#include <math.h>
#include <stdio.h>
#include <string.h>

static void unchanged(kalman_1d_t k, float angle, float rate, float dt) {
    unsigned char snapshot[sizeof k];
    memcpy(snapshot, &k, sizeof k);
    float before = k.angle;
    assert(kalman_filter_update(&k, angle, rate, dt) == before);
    assert(memcmp(snapshot, &k, sizeof k) == 0);
}

int main(void) {
    const float dt = 0.005f;
    kalman_1d_t k;
    kalman_filter_init(&k, dt, KALMAN_Q_ANGLE, KALMAN_Q_BIAS, KALMAN_R_MEASURE);
    kalman_1d_t bad = k;
    bad.R_measure = -0.01f;
    unchanged(bad, 30, 8, dt);
    bad.R_measure = 0;
    unchanged(bad, 30, 8, dt);
    const float invalid[] = {NAN, INFINITY, -INFINITY, -1.0f};
    for (int i = 0; i < 4; i++) {
        float x = invalid[i];
        if (i < 3) {
            unchanged(k, x, 8, dt);
            unchanged(k, 30, x, dt);
        }
        unchanged(k, 30, 8, x);
        bad = k;
        bad.Q_angle = x;
        unchanged(bad, 30, 8, dt);
        bad = k;
        bad.Q_bias = x;
        unchanged(bad, 30, 8, dt);
        bad = k;
        bad.R_measure = x;
        unchanged(bad, 30, 8, dt);
        bad = k;
        bad.dt = x;
        unchanged(bad, 30, 8, dt);
    }
    bad = k;
    assert(kalman_filter_predict(&bad, NAN, dt) == 0);
    assert(kalman_filter_predict(&bad, 8, -dt) == 0);
    assert(bad.P_00 == 1 && bad.P_01 == 0);
    assert(fabsf(kalman_filter_predict(&bad, 8, dt) - 8*dt) < 1e-6f);
    assert(bad.P_00 > 1 && bad.bias == 0);
    unchanged(k, 12, FLT_MAX, 2.0f);
    bad = k;
    bad.angle = -FLT_MAX;
    unchanged(bad, FLT_MAX, 0, dt);
    for (int i = 0; i < 2000; i++) {
        kalman_filter_update(&k, 10, 0, dt);
        assert(fabsf(k.P_10 - k.P_01) < 1e-5f);
        assert(k.P_00 >= 0 && k.P_11 >= 0);
    }
    assert(fabsf(k.angle - 10) < 0.1f);
    puts("Numerical guards and covariance: passed");
    return 0;
}

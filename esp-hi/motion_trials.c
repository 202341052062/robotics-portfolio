/* 作品集整理阶段新增。合成姿态序列，不涉及设备采集。 */
#include "kalman_filter.h"
#include <assert.h>
#include <math.h>
#include <stdio.h>

enum Trial { STILL, RAMP, JITTER, STEP, DROPOUT };
enum { SAMPLES = 2000, HOLD = 40 };
typedef struct { double squares, peak; } Errors;

static void record(Errors *metric, double error) {
    assert(isfinite(error));
    metric->squares += error * error;
    metric->peak = fmax(metric->peak, fabs(error));
}

static void trial(enum Trial kind, const char *name) {
    const int periods[] = {3, 6, 4, 7};
    const float speed = kind == STILL ? 0.0f : 3.0f;
    const int event = kind == STEP ? 4000 : (kind == DROPOUT ? 4500 : -1);
    int ms = 0, missed = 0, streak = 0, recovery = -1;
    Errors direct = {0}, filtered = {0};
    double truth = 0, integral = 0;
    kalman_1d_t k;
    kalman_filter_init(&k, 0.005f, KALMAN_Q_ANGLE, KALMAN_Q_BIAS, KALMAN_R_MEASURE);

    for (int i = 0; i < SAMPLES; i++) {
        int delta = kind == JITTER ? periods[i % 4] : 5;
        float dt = (float)delta / 1000.0f;
        /* Select inputs at the start of [ms, ms+delta), score at its end. */
        int missing = kind == DROPOUT && ms >= 4000 && ms < 4500;
        float bias = kind == STEP && ms >= 4000 ? 2.5f : 0.5f;
        float gyro = speed + bias + (missing ? 2.0f : 0.0f);
        ms += delta;
        truth += (double)speed * delta / 1000;
        integral += (double)gyro * delta / 1000;

        float estimate;
        if (missing) {
            missed++;
            estimate = kalman_filter_predict(&k, gyro, dt);
        } else {
            float observation = (float)(truth + (i % 2 ? 0.2 : -0.2));
            estimate = kalman_filter_update(&k, observation, gyro, dt);
        }
        assert(fabsf(k.P_01 - k.P_10) < 1e-5f);
        assert(k.P_00 >= 0 && k.P_11 >= 0);
        record(&direct, integral - truth);
        record(&filtered, estimate - truth);
        if (event >= 0 && ms >= event && recovery < 0) {
            streak = fabs(estimate - truth) <= 0.1 ? streak + 1 : 0;
            if (streak == HOLD) recovery = ms - event;
        }
    }
    printf("%-8s %7.5f / %8.5f    %7.5f / %7.5f    %3d    ", name,
           sqrt(direct.squares / SAMPLES), direct.peak,
           sqrt(filtered.squares / SAMPLES), filtered.peak, missed);
    if (event < 0) puts("n/a");
    else if (recovery < 0) puts("none");
    else printf("%d ms\n", recovery);
    assert(ms == 10000 && missed == (kind == DROPOUT ? 100 : 0));
    assert(filtered.squares < direct.squares && filtered.peak < direct.peak);
    assert(event < 0 || recovery >= 0);
    if (kind == DROPOUT) assert(filtered.peak > 0.9 && filtered.peak < 1.1);
}

int main(void) {
    puts("Synthetic | integral RMSE/peak   Kalman RMSE/peak (deg)  lost   recovery");
    trial(STILL, "still");
    trial(RAMP, "ramp");
    trial(JITTER, "jitter");
    trial(STEP, "step");
    trial(DROPOUT, "dropout");
    return 0;
}

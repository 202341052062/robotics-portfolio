/**
 * @file    kalman_filter.c
 * @brief   一维卡尔曼滤波器实现 — 姿态融合
 *
 * 数学模型：
 *   状态: X = [angle, bias]^T
 *   预测: angle_k = angle_{k-1} + (rate - bias_{k-1}) * dt
 *         bias_k  = bias_{k-1}
 *   更新: 用加速度计角度修正预测值
 *
 * P[2][2] 为误差协方差矩阵：
 *   P = [P_00, P_01; P_10, P_11]
 */

#include "kalman_filter.h"

#include <math.h>

/* ============================================================
 * 公开接口实现
 * ============================================================ */

void kalman_filter_init(kalman_1d_t *kf, float dt,
                        float Q_angle, float Q_bias, float R_meas)
{
    if (!kf) return;

    kf->angle   = 0.0f;
    kf->bias    = 0.0f;
    kf->rate    = 0.0f;
    kf->dt      = dt;

    /* Q — 过程噪声协方差 */
    kf->Q_angle = Q_angle;
    kf->Q_bias  = Q_bias;

    /* R — 测量噪声协方差 */
    kf->R_measure = R_meas;

    /* P — 初始误差协方差矩阵 (初始不确定性较大) */
    kf->P_00 = 1.0f;
    kf->P_01 = 0.0f;
    kf->P_10 = 0.0f;
    kf->P_11 = 1.0f;

}

/* 作品集整理阶段新增。复用原预测和修正公式，验证后再写回。 */
static int state_ok(const kalman_1d_t *kf)
{
    return isfinite(kf->angle) && isfinite(kf->rate) && isfinite(kf->bias)
        && isfinite(kf->P_00) && isfinite(kf->P_01)
        && isfinite(kf->P_10) && isfinite(kf->P_11)
        && kf->P_00 >= 0 && kf->P_11 >= 0;
}

static void predict_step(kalman_1d_t *kf, float new_rate, float dt)
{
    /* Record the exact interval used below, including sub-0.1 ms jitter. */
    kf->dt = dt;

    /* ========== 步骤1: 预测 ========== */
    /* 状态预测: angle += (rate - bias) * dt */
    kf->rate = new_rate - kf->bias;
    kf->angle += kf->rate * dt;

    /* P 预测: P = F*P*F' + Q */
    /* F = [1, -dt; 0, 1] */
    kf->P_00 += dt * (kf->P_11 * dt - kf->P_01 - kf->P_10 + kf->Q_angle);
    kf->P_01 -= dt * kf->P_11;
    kf->P_10 -= dt * kf->P_11;
    kf->P_11 += kf->Q_bias * dt;
}

static int correct_step(kalman_1d_t *kf, float new_angle)
{
    /* ========== 步骤2: 更新 (用加速度计角度修正) ========== */
    /* 计算残差 (innovation) */
    float y = new_angle - kf->angle;

    /* 计算卡尔曼增益 K = P * H' * S^(-1)
     *   H = [1, 0], 所以:
     *   S = P_00 + R
     *   K_0 = P_00 / S
     *   K_1 = P_10 / S
     */
    float S = kf->P_00 + kf->R_measure;
    if (!isfinite(S) || S <= 0 || !isfinite(y)) return 0;
    float K_0 = kf->P_00 / S;
    float K_1 = kf->P_10 / S;

    /* 状态修正: X = X + K * y */
    kf->angle += K_0 * y;
    kf->bias  += K_1 * y;

    /* P 更新: P = (I - K*H) * P
     *   P_00 = P_00 - K_0 * P_00
     *   P_01 = P_01 - K_0 * P_01
     *   P_10 = P_10 - K_1 * P_00
     *   P_11 = P_11 - K_1 * P_01
     */
    float P_00_save = kf->P_00;
    float P_01_save = kf->P_01;

    kf->P_00 -= K_0 * P_00_save;
    kf->P_01 -= K_0 * P_01_save;
    kf->P_10 -= K_1 * P_00_save;
    kf->P_11 -= K_1 * P_01_save;

    return state_ok(kf);
}

static float advance(kalman_1d_t *kf, float new_rate, float dt, const float *angle)
{
    if (!kf) return 0.0f;
    if (!state_ok(kf) || !isfinite(new_rate) || (angle && !isfinite(*angle))
        || !isfinite(dt) || dt <= 0 || !isfinite(kf->dt) || kf->dt <= 0
        || !isfinite(kf->Q_angle) || kf->Q_angle < 0
        || !isfinite(kf->Q_bias) || kf->Q_bias < 0
        || !isfinite(kf->R_measure) || kf->R_measure <= 0)
        return kf->angle;

    kalman_1d_t next = *kf;
    predict_step(&next, new_rate, dt);
    if (!state_ok(&next)) return kf->angle;
    if (angle && !correct_step(&next, *angle)) return kf->angle;
    *kf = next;
    return kf->angle;
}

float kalman_filter_update(kalman_1d_t *kf, float new_angle,
                           float new_rate, float dt)
{
    return advance(kf, new_rate, dt, &new_angle);
}

float kalman_filter_predict(kalman_1d_t *kf, float new_rate, float dt)
{
    return advance(kf, new_rate, dt, 0);
}

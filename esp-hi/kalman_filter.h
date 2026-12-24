/**
 * @file    kalman_filter.h
 * @brief   一维卡尔曼滤波器 — 用于俯仰角姿态解算
 *
 * 状态: [angle, bias]^T
 * 测量: 加速度计推算的角度
 * 控制输入: 陀螺仪角速度
 *
 * 使用互补特性：
 *   陀螺仪 → 短期精确，长期漂移
 *   加速度计 → 长期稳定，短期噪声大
 *   卡尔曼 → 根据协方差对预测与观测加权
 */

#ifndef KALMAN_FILTER_H
#define KALMAN_FILTER_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/* ============================================================
 * 可配置宏定义
 * ============================================================ */
#define KALMAN_Q_ANGLE         0.001f              /* 过程噪声协方差 (角度) */
#define KALMAN_Q_BIAS          0.003f              /* 过程噪声协方差 (零偏) */
#define KALMAN_R_MEASURE       0.03f               /* 测量噪声协方差 */

/* ============================================================
 * 滤波器状态
 * ============================================================ */
typedef struct {
    float angle;                /* 最优估计角度 (°) */
    float bias;                 /* 陀螺仪零偏估计 (°/s) */
    float rate;                 /* 无偏角速度 (°/s) */

    /* 误差协方差矩阵 P[2][2] */
    float P_00;
    float P_01;
    float P_10;
    float P_11;

    /* 过程噪声 Q */
    float Q_angle;
    float Q_bias;

    /* 测量噪声 R */
    float R_measure;

    /* 采样周期 (s) */
    float dt;
} kalman_1d_t;

/* ============================================================
 * 公开接口
 * ============================================================ */

/**
 * @brief  初始化卡尔曼滤波器
 * @param kf      滤波器句柄
 * @param dt      采样周期 (秒), 例如 5ms = 0.005
 * @param Q_angle 角度过程噪声 (默认 0.001)
 * @param Q_bias  零偏过程噪声 (默认 0.003)
 * @param R_meas  测量噪声 (默认 0.03)
 */
void kalman_filter_init(kalman_1d_t *kf, float dt,
                        float Q_angle, float Q_bias, float R_meas);

/**
 * @brief  执行一次卡尔曼滤波更新
 *
 * @param kf       滤波器句柄
 * @param new_angle 加速度计推算角度 (°)
 * @param new_rate  陀螺仪角速度 (°/s)
 * @param dt        距上次更新的时间 (秒)
 * @return 滤波后的角度 (°)
 */
float kalman_filter_update(kalman_1d_t *kf, float new_angle,
                           float new_rate, float dt);

/* 作品集整理阶段新增。观测缺失时仅按角速度预测一步。 */
float kalman_filter_predict(kalman_1d_t *kf, float new_rate, float dt);

#ifdef __cplusplus
}
#endif

#endif /* KALMAN_FILTER_H */

# 双剑合“臂”家庭机器人

[项目目录](../README.md)　/　[独立仓库](https://github.com/202341052062/dual-arm-home-robot)　/　[完整图集](https://wangnan-robotics.partedtomato.chatgpt.site/#project-dual-arm)　[备用图集](https://202341052062.github.io/robotics-portfolio/#project-dual-arm)　/　[自动测试](https://github.com/202341052062/dual-arm-home-robot/actions/workflows/check.yml)

省级大创主持人 · ESP32 / K210 / PWM

我负责主控固件、舵机控制和整机联调。结题后补写平面标定示例，用未参与拟合的点检查图像到工作台的坐标换算。

## 为什么还要留检查点？

平面仿射映射有六个参数。三个不共线的对应点提供六个约束，恰好能解出它们。只用这三点验算，很难发现参考点本身的标记偏差。

从 [fit 和 evaluate](https://github.com/202341052062/dual-arm-home-robot/blob/main/dual-arm/calibration.py) 分别查看三角形内的坐标换算，以及独立检查点的误差统计。误差单位与工作平面一致。校准范围内能给出坐标，也仍需检查机械臂可达性。

## 把第三个参考点移近

在独立仓库运行 `python -B layout.py`。两种布局使用同一模拟平面，底边固定为 100 像素，第三点的纵坐标都多记 1 像素。

| 参考高度 | 检查点最大换算偏差 |
| --- | --- |
| 100 像素 | 0.0238 mm |
| 5 像素 | 0.4000 mm |

[对照实验](https://github.com/202341052062/dual-arm-home-robot/blob/main/layout.py)使用两种布局共同覆盖的三个检查点，[单元测试](https://github.com/202341052062/dual-arm-home-robot/blob/main/test_layout.py)用代数推导出的结果核对。这个数字只描述坐标换算，实物夹取还受视角、目标高度、关节间隙等影响。原主控固件未完整留存。

[![双剑合“臂”家庭机器人](../images/dual-arm-2.webp)](https://wangnan-robotics.partedtomato.chatgpt.site/#project-dual-arm)

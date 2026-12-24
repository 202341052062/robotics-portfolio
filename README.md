# 嵌入式系统与机器人作品集

[![Offline checks](https://github.com/202341052062/robotics-portfolio/actions/workflows/check.yml/badge.svg)](https://github.com/202341052062/robotics-portfolio/actions/workflows/check.yml)　[项目实物与分工](https://wangnan-robotics.partedtomato.chatgpt.site/#work) · [交互实验](https://wangnan-robotics.partedtomato.chatgpt.site/#lab) · [竞赛成果](https://wangnan-robotics.partedtomato.chatgpt.site/#honors)

郑汪楠 · 通信工程 2027 届 · C / Python · STM32 / ESP32

我负责过主控固件、传感器通信和整机联调。这里整理了 8 个项目，包含从原工程移植的 2 个 C 模块、整理时补写的协议回放与测试，以及团队原型和设计说明。

## 一分钟运行

在仓库根目录执行 `python demo.py`。只需 Python 3.10 及以上版本，无需开发板或第三方库。

| 实验 | 预期结果 | 实现与测试 |
| --- | --- | --- |
| 16 位音频分帧 | 1,024 字节拆成 254 × 4 + 8，重组后逐字节相同 | [发送与接收](esp-hi/voice.py) · [拆包测试](test_audio_stats.py) |
| 遥测流恢复 | 拒绝一行坏数据，再从两段串口输入中恢复评分 55 的记录 | [流式解析](cabinet/stream.py) · [边界测试](test_stream.py) |
| 救援提示 | 同样的置信度下，断帧使首次提示从 200 ms 推迟到 600 ms | [计时逻辑](vitaseeker/timeline.py) · [多窗口对照](vitaseeker/compare.py) |

## 三个代表项目

| [ESP-Hi 智宠](esp-hi/README.md) | [智能储物柜](cabinet/README.md) | [VitaSeeker 救援机器人](vitaseeker/README.md) |
| :--- | :--- | :--- |
| ![双轮智宠正面](esp-hi/prototype.jpg) | ![传感器与主控接线](cabinet/prototype.jpg) | ![履带救援平台](vitaseeker/prototype.jpg) |
| 项目负责人 · ESP32-S3 | 课程设计 · STM32F103ZET6 | 项目主持人 · 多传感器融合 |
| [姿态估计](esp-hi/kalman_filter.c) · [串口分帧](esp-hi/voice.py) | [纯整数模糊评价](cabinet/fuzzy.c) · [遥测解析](cabinet/telemetry.py) | [双模态判定](vitaseeker/replay.py) · [断帧复位](vitaseeker/timeline.py) |

## 三个可复现的工程问题

- **静止的机器人为什么越算越倾斜？** 智宠的 C 模块用加速度计修正积分漂移，同时估计陀螺仪零偏。在有固定偏差的合成序列中，估计值从零收敛到 0.798°/s。
- **多项正常读数会不会掩盖一次异常？** 储物柜项目把加权平均与单项最大值相结合，再用特定事件设置评分下限。桌面程序遍历 808 组输入。
- **丢帧之后还能算连续三帧吗？** 保持置信度不变，正常采样时在 200 ms 首次提示，插入一次断帧后在 600 ms 首次提示。[查看实验条件](vitaseeker/README.md)。

## 其他竞赛项目

| 项目 | 工程问题 | 内容 |
| --- | --- | --- |
| [双剑合“臂”](dual-arm/README.md) | 从图像坐标到机械臂工作平面 | 省级大创结题 · 平面标定示例 |
| [格斗小车](arena/README.md) | 两版传感器触发程序的时序差异 | 动作序列与边界测试 |
| [Master Farmer](field/README.md) | 交错种植时如何对准作物 | 原型与作业流程 |
| [穿梭者](crawler/README.md) | 狭小空间如何移动和回传环境数据 | 仿生机构与控制分工 |
| [攀登者](stairs/README.md) | 清洁与爬梯动作怎样衔接 | 团队参赛项目 · 参与成员 |

## 一次运行全部离线验证

在仓库根目录执行 [verify.py](verify.py)。需要 Python 3.10+ 和 C11 编译器，无第三方 Python 依赖。程序在临时目录编译，任何一项失败都会以非零状态退出。GitHub Actions 使用相同入口。

| 环境 | 命令 |
| --- | --- |
| Linux，GCC | `python3 -B verify.py --cc gcc` |
| Windows，Visual Studio 开发者命令提示符 | `python -B verify.py --cc cl` |
| 仅有 Python | `python -m unittest -v`，再运行 `python demo.py` 和 `python -m vitaseeker.compare`，跳过 C 程序 |

### 验证范围

| 可复现实验 | 重点观察 |
| --- | --- |
| [串口流拆包](test_audio_stats.py) | 同一字节流按不同方式送入，载荷与五类统计是否一致 |
| [连续帧对照](vitaseeker/compare.py) | 三个窗口在同一组时序上的帧误报、事件漏报与首次提示延迟 |
| [遥测联测](cabinet/check_fixture.py) | 10 组 C 输出按三种分块方式回放，另保留 808 组输入 |
| [姿态估计](esp-hi/motion_trials.c) | 直接积分与卡尔曼估计的误差、观测缺失与恢复时间 |

所有新增输入均为合成数据。实物照片和团队成果用于说明项目背景，离线实验不提供实机性能结论。

## 代码与数据来源

| 内容 | 材料来源 | 验证范围 |
| --- | --- | --- |
| 姿态估计与柜体评价 | 从原 C 工程移除板级依赖，滤波器增加无效输入检查 | 合成样本与离线断言 |
| 图像、音频、遥测与提示逻辑 | 整理作品集时依据接口和项目报告重写 | 解析、异常输入、时序边界 |
| 双臂标定与小车运动 | 补充的平面标定示例、旧版动作函数的时序复盘 | 数值映射与动作切换 |
| 农业、仿生与楼梯机器人 | 团队报告和原型照片 | 设计说明与可复测问题 |

[离线演示](demo.py) · [基础协议测试](test_portfolio.py) · [跨模块测试](test_systems.py) · [边界回归测试](test_boundaries.py)

竞赛结果按团队成绩列示。本仓库不提供可直接烧录的整机固件、训练模型、个人证件或网络配置。

# 嵌入式系统与机器人作品集

[![Offline checks](https://github.com/202341052062/robotics-portfolio/actions/workflows/check.yml/badge.svg)](https://github.com/202341052062/robotics-portfolio/actions/workflows/check.yml)　[项目实物与分工](https://wangnan-robotics.partedtomato.chatgpt.site/#work) · [交互实验](https://wangnan-robotics.partedtomato.chatgpt.site/#lab) · [竞赛成果](https://wangnan-robotics.partedtomato.chatgpt.site/#honors)

郑汪楠 · 通信工程 2027 届 · C / Python · STM32 / ESP32

我做过主控固件、传感器通信和整机联调。这里收录 7 个项目。ESP-Hi 和储物柜各有一个从原工程移植的 C 模块。串口分帧、回放工具和自动测试是后续整理成果。双臂机器人附平面标定示例，另有三项团队原型记录。

## 先运行，再看实现

在仓库根目录执行 `python -B demo.py`。需要 Python 3.10 或以上版本，仅依赖标准库。下表给出固定合成输入的预期结果。

| 可复现的问题 | 观察结果 | 实现与验证 |
| --- | --- | --- |
| 1,024 字节强转为 8 位长度会怎样？ | 长度变成 0。按 16 位采样点切为 254 × 4 + 8 字节，加帧头和校验共 1,044 字节 | [C 分帧器](esp-hi/pcm_frame.c) · [Python 接收器](esp-hi/voice.py) · [联测](esp-hi/check_frames.py) |
| 坏行会影响下一行吗？ | 拒绝一行后，从两个分块中恢复评分 55 的记录 | [流式解析](cabinet/stream.py) · [边界测试](test_stream.py) |
| 三个有效分数一定触发提示吗？ | 间隔上限为 150 ms 时，100 ms 等间隔可触发，600 ms 等间隔每次都会重置 | [时间判定](vitaseeker/timeline.py) · [反例](vitaseeker/cadence.py) |

## 三个代表项目

| [ESP-Hi 智宠](esp-hi/README.md) | [智能储物柜](cabinet/README.md) | [VitaSeeker 救援机器人](vitaseeker/README.md) |
| :--- | :--- | :--- |
| ![双轮智宠正面](esp-hi/prototype.jpg) | ![传感器与主控接线](cabinet/prototype.jpg) | ![履带救援平台](vitaseeker/prototype.jpg) |
| 项目负责人 · ESP32-S3 | 课程设计 · STM32F103ZET6 | 项目主持人 · 多传感器融合 |
| [姿态估计](esp-hi/kalman_filter.c) · [串口分帧](esp-hi/voice.py) | [纯整数模糊评价](cabinet/fuzzy.c) · [遥测解析](cabinet/telemetry.py) | [双模态判定](vitaseeker/replay.py) · [断帧复位](vitaseeker/timeline.py) |

## 技术取舍

- **姿态估计**　[五组合成序列](esp-hi/README.md)同时报告均方根误差、峰值与恢复时间。500 ms 缺测期间，预测仍随陀螺仪偏差累积误差。桌面实验未覆盖车轮打滑或机身振动。
- **储物柜监测**　[并发异常用例](cabinet/test_fuzzy.c)中，烟雾与闯入同时出现，来源字段仍指向烟雾，评分却由闯入规则抬到 90。单个来源字段无法解释全部触发原因。
- **多模态判定**　[窗口对照](vitaseeker/README.md)里，连续三帧滤掉了孤立干扰，也漏掉了短时目标与断帧目标。比较只使用 7 个手工标注片段。

## 其他项目

| 项目 | 工程问题 | 内容 |
| --- | --- | --- |
| [双剑合“臂”](dual-arm/README.md) | 从图像坐标到机械臂工作平面 | 省级大创结题 · 平面标定示例 |
| [Master Farmer](field/README.md) | 交错种植时如何对准作物 | 原型与作业流程 |
| [穿梭者](crawler/README.md) | 狭小空间如何移动和回传环境数据 | 仿生机构与控制分工 |
| [攀登者](stairs/README.md) | 清洁与爬梯动作怎样衔接 | 团队参赛项目 · 参与成员 |

## 完整验证

在仓库根目录执行 [verify.py](verify.py)。需要 Python 3.10+ 和 C11 编译器，无第三方 Python 依赖。程序在临时目录编译，任何一项失败都会以非零状态退出。GitHub Actions 用 GCC 和 Clang 分别执行同一入口。

| 环境 | 命令 |
| --- | --- |
| Linux，GCC | `python3 -B verify.py --cc gcc` |
| Windows，Visual Studio 开发者命令提示符 | `python -B verify.py --cc cl` |
| 仅有 Python | `python -m unittest -v`，再运行 `python demo.py` 和 `python -m vitaseeker.compare`，跳过 C 程序 |

### 验证范围

| 可复现实验 | 重点观察 |
| --- | --- |
| [C 端分帧](esp-hi/test_frames.c) | 比较 8 组输入的 C 与 Python 封包结果，按 4 种分块方式核对 32 帧 |
| [串口流拆包](test_audio_stats.py) | 同一字节流按不同方式送入，载荷与五类统计是否一致 |
| [连续帧对照](vitaseeker/compare.py) | 三个窗口在同一组时序上的帧误报、事件漏报与首次提示延迟 |
| [遥测联测](cabinet/check_fixture.py) | 10 组 C 输出按三种分块方式回放，另保留 808 组输入 |
| [姿态估计](esp-hi/motion_trials.c) | 直接积分与卡尔曼估计的误差、观测缺失与恢复时间 |

所有新增输入均为合成数据。实物照片和团队成果用于说明项目背景，离线实验不提供实机性能结论。

## 代码与数据来源

| 内容 | 材料来源 | 验证范围 |
| --- | --- | --- |
| 姿态估计与柜体评价 | 从原 C 工程移除板级依赖，滤波器补充异常输入检查与缺测预测 | 合成样本与离线断言 |
| 图像、音频、遥测与提示逻辑 | 整理作品集时依据接口和项目报告重写 | 解析、异常输入、时序边界 |
| 双臂标定 | 补充的固定平面三点标定示例 | 坐标映射与越界拒绝 |
| 农业、仿生与楼梯机器人 | 团队报告和原型照片 | 设计说明与可复测问题 |

[离线演示](demo.py) · [基础协议测试](test_portfolio.py) · [跨模块测试](test_systems.py) · [边界回归测试](test_boundaries.py)

竞赛结果按团队成绩列示。本仓库不提供可直接烧录的整机固件、训练模型、个人证件或网络配置。

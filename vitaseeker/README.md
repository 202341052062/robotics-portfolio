# VitaSeeker 救援机器人

[项目目录](../README.md)　/　[独立仓库](https://github.com/202341052062/vitaseeker)　/　[完整图集](https://wangnan-robotics.partedtomato.chatgpt.site/#project-vitaseeker)　[备用图集](https://202341052062.github.io/robotics-portfolio/#project-vitaseeker)　/　[自动测试](https://github.com/202341052062/vitaseeker/actions/workflows/check.yml)

省级大创主持人 · 视觉 / 声源定位 / 毫米波雷达

我组织团队设计联合探测方案。根据留存的 K210 脚本复现旧坐标重复上报，再用合成序列比较连续确认的收益和代价。

## 为什么三条相同的消息有不同含义？

在独立仓库运行 `python -B -m vitaseeker.legacy`。留存的 K210 脚本每轮重置声音方向，视觉坐标则会保留。三种输入都能发出 `160,120,F`。

- 声音触发，坐标沿用默认中心。
- 视觉更新到画面中心，声音方向取默认 F。
- 视觉分数 0.78，达到发送条件，尚未达到更新坐标的条件。

在[发送回放](https://github.com/202341052062/vitaseeker/blob/main/vitaseeker/legacy.py)中，`vision_updated` 和 `coordinate_age_ms` 只供演示。原始文本不含这些字段。研究报告采用 K230 方案，接口兼容性另需验证。

## 如果有采样时间会怎样？

[采样时间检查](https://github.com/202341052062/vitaseeker/blob/main/vitaseeker/samples.py)使用单独构造的视觉、雷达时间与融合分数。保持三次收包都相隔 100 ms，只把雷达的采样时间改为 0、0、0。[回归测试](https://github.com/202341052062/vitaseeker/blob/main/test_samples.py)验证同一条雷达数据不会反复推进计数。

在[连续帧对照](https://github.com/202341052062/vitaseeker/blob/main/vitaseeker/compare.py)中，稳定目标在 300 ms 出现，单帧规则立刻提示，连续三帧到 500 ms 才提示。短目标仅持续两帧。实验揭示时延与漏报的关系，无法推断真实场景的检测性能。

[![VitaSeeker 救援机器人](../images/vitaseeker.webp)](https://wangnan-robotics.partedtomato.chatgpt.site/#project-vitaseeker)

# ESP-Hi 桌面智宠

[项目目录](../README.md)　/　[独立仓库](https://github.com/202341052062/esp-hi-robot)　/　[完整图集](https://wangnan-robotics.partedtomato.chatgpt.site/#project-esp-hi)　[备用图集](https://202341052062.github.io/robotics-portfolio/#project-esp-hi)　/　[自动测试](https://github.com/202341052062/esp-hi-robot/actions/workflows/check.yml)

项目负责人 · ESP32-S3 / FreeRTOS / C

我负责主从通信与运动控制。控制器先计算两轮的共同驱动量，再根据转向需求给两侧加减不同的量。

## 跟一次转向指令

看 [balance_step](https://github.com/202341052062/esp-hi-robot/blob/main/esp-hi/balance.c)，先找 `goal_dps`，再找 `base`、`turn` 和左右轮输出。外环输入是俯仰角，内环反馈是机身角速度。变量名里的 rate 指陀螺仪读数。

| 条件 | 左轮 | 右轮 | 看到了什么 |
| --- | --- | --- | --- |
| 零初态、姿态误差为零、横向偏移 50 | +9 | −9 | 转向项在两侧符号相反 |
| 零初态、横纵偏移均为 127、姿态读数为零 | 100 | 82 | 基础量 100，加减 18 后，左侧触及上限 |

[控制测试](https://github.com/202341052062/esp-hi-robot/blob/main/esp-hi/test_balance.c)还检查刚好离开死区时的输出。上述数字是合成输入下的有符号指令。若想知道底盘多久恢复平衡，还需要实际轮端响应、扰动和姿态记录。

## 跟一块串口数据

从 [pcm_frame](https://github.com/202341052062/esp-hi-robot/blob/main/esp-hi/pcm_frame.c) 看整块长度如何保留为 `size_t`。每帧载荷上限为 254 字节，保留完整的 16 位单声道采样点。发送函数暂时写不进去时，上层等待下一次可写机会。只有当前帧全部送出，输入指针才推进。

在 ESP-Hi 仓库运行 `python -B demo.py` 可看到五帧重组。[联测](https://github.com/202341052062/esp-hi-robot/blob/main/esp-hi/check_frames.py)把 C 输出与 Python 封包结果逐字节比较，再按四种读取粒度检查独立接收器。

[![ESP-Hi 桌面智宠](../images/esp-hi.webp)](https://wangnan-robotics.partedtomato.chatgpt.site/#project-esp-hi)

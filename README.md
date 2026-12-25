# 郑汪楠 · 嵌入式开发与机器人系统

集美大学诚毅学院 · 通信工程 · 2027 届　｜　[个人作品集](https://wangnan-robotics.partedtomato.chatgpt.site/)　[备用站](https://202341052062.github.io/robotics-portfolio/)　[竞赛与成果](https://202341052062.github.io/robotics-portfolio/#honors)　[打包下载源码](https://202341052062.github.io/robotics-portfolio/robotics-portfolio.zip)

我用 C 开发主控程序，用 Python 回放传感器和通信数据。这里选了四个能在电脑上复现的问题。点击项目名进入独立仓库，点击代码链接直接查看实现。

## 项目与源码

<table>
<tr>
<td width="35%" align="center"><a href="https://github.com/202341052062/esp-hi-robot"><img src="images/esp-hi.webp" width="340" alt="ESP-Hi 桌面智宠"></a></td>
<td valign="top"><strong><a href="https://github.com/202341052062/esp-hi-robot">ESP-Hi 桌面智宠</a></strong><br><sub>项目负责人 · ESP32-S3 / FreeRTOS / C</sub><br><br>
<b>两轮机器人怎样一边保持平衡，一边转弯？</b><br>我负责主从通信与运动控制。控制器先计算两轮的共同驱动量，再根据转向需求给两侧加减不同的量。<br><br>
<a href="https://github.com/202341052062/esp-hi-robot/blob/main/esp-hi/balance.c">双环 PID</a>　·　<a href="https://github.com/202341052062/esp-hi-robot/blob/main/esp-hi/kalman_filter.c">姿态滤波</a>　·　<a href="https://github.com/202341052062/esp-hi-robot/blob/main/esp-hi/pcm_frame.c">串口分帧</a><br>
<a href="esp-hi/README.md">怎么读这段代码</a>　·　<a href="https://github.com/202341052062/esp-hi-robot/actions/workflows/check.yml">自动测试</a>　·　<a href="https://wangnan-robotics.partedtomato.chatgpt.site/#project-esp-hi">原型图集</a></td>
</tr>
<tr>
<td width="35%" align="center"><a href="https://github.com/202341052062/stm32-smart-cabinet"><img src="images/cabinet-2.webp" width="340" alt="智能储物柜"></a></td>
<td valign="top"><strong><a href="https://github.com/202341052062/stm32-smart-cabinet">智能储物柜</a></strong><br><sub>综合实训课程设计 · STM32 / ESP32 / Web</sub><br><br>
<b>柜门同样打开，为什么一次是 18 分，另一次是 90 分？</b><br>我把环境与门禁数据接到监控页面。切换授权开门和异常开门两组输入，可以看到门磁和闯入标志各自的作用。<br><br>
<a href="https://github.com/202341052062/stm32-smart-cabinet/blob/main/cabinet/fuzzy.c">评分函数</a>　·　<a href="https://github.com/202341052062/stm32-smart-cabinet/blob/main/cabinet/stream.py">遥测接收</a>　·　<a href="https://202341052062.github.io/robotics-portfolio/cabinet-replay.html#authorized">场景回放</a><br>
<a href="cabinet/README.md">怎么读这段代码</a>　·　<a href="https://github.com/202341052062/stm32-smart-cabinet/actions/workflows/check.yml">自动测试</a>　·　<a href="https://wangnan-robotics.partedtomato.chatgpt.site/#project-cabinet">原型图集</a></td>
</tr>
<tr>
<td width="35%" align="center"><a href="https://github.com/202341052062/vitaseeker"><img src="images/vitaseeker.webp" width="340" alt="VitaSeeker 救援机器人"></a></td>
<td valign="top"><strong><a href="https://github.com/202341052062/vitaseeker">VitaSeeker 救援机器人</a></strong><br><sub>省级大创主持人 · 视觉 / 声源定位 / 毫米波雷达</sub><br><br>
<b>三次收到同一位置，能证明连续发现目标吗？</b><br>我组织团队设计联合探测方案。根据留存的 K210 脚本复现旧坐标重复上报，再用合成序列比较连续确认的收益和代价。<br><br>
<a href="https://github.com/202341052062/vitaseeker/blob/main/vitaseeker/legacy.py">发送条件</a>　·　<a href="https://github.com/202341052062/vitaseeker/blob/main/vitaseeker/samples.py">采样时刻</a>　·　<a href="https://github.com/202341052062/vitaseeker/blob/main/vitaseeker/compare.py">窗口对照</a><br>
<a href="vitaseeker/README.md">怎么读这段代码</a>　·　<a href="https://github.com/202341052062/vitaseeker/actions/workflows/check.yml">自动测试</a>　·　<a href="https://wangnan-robotics.partedtomato.chatgpt.site/#project-vitaseeker">原型图集</a></td>
</tr>
<tr>
<td width="35%" align="center"><a href="https://github.com/202341052062/dual-arm-home-robot"><img src="images/dual-arm-2.webp" width="340" alt="双剑合“臂”家庭机器人"></a></td>
<td valign="top"><strong><a href="https://github.com/202341052062/dual-arm-home-robot">双剑合“臂”家庭机器人</a></strong><br><sub>省级大创主持人 · ESP32 / K210 / PWM</sub><br><br>
<b>同样标错一个像素，为什么参考点挤在一起时偏差更大？</b><br>我负责主控固件、舵机控制和整机联调。结题后补写平面标定示例，用未参与拟合的点检查图像到工作台的坐标换算。<br><br>
<a href="https://github.com/202341052062/dual-arm-home-robot/blob/main/dual-arm/calibration.py">坐标换算</a>　·　<a href="https://github.com/202341052062/dual-arm-home-robot/blob/main/layout.py">布局实验</a>　·　<a href="https://github.com/202341052062/dual-arm-home-robot/blob/main/test_layout.py">误差核对</a><br>
<a href="dual-arm/README.md">怎么读这段代码</a>　·　<a href="https://github.com/202341052062/dual-arm-home-robot/actions/workflows/check.yml">自动测试</a>　·　<a href="https://wangnan-robotics.partedtomato.chatgpt.site/#project-dual-arm">原型图集</a></td>
</tr>
</table>

## 在电脑上复现

[下载源码包](https://202341052062.github.io/robotics-portfolio/robotics-portfolio.zip)并解压。用 Python 3.10 或更高版本进入任一项目目录运行 `python -B demo.py`。四个演示都使用标准库，无需连接设备。

| 想观察的现象 | 在对应仓库的根目录运行 | 观察点 |
| --- | --- | --- |
| ESP-Hi 传输一块采样数据 | `python -B demo.py` | 1024 字节分成五帧，接收端按另一种长度分批读取后还能完整重组 |
| 储物柜的不同开门场景 | 用浏览器打开 `cabinet/monitor.html` | 切换第 9 至 11 条，对照主要来源和闯入标志 |
| VitaSeeker 的误报与漏报 | `python -B -m vitaseeker.compare` | 同一组合成片段中，连续确认会漏掉仅持续两帧的目标 |
| 双臂机器人的参考点布局 | `python -B layout.py` | 只改变第三个参考点的高度，比较标记误差对换算的影响 |

完整测试运行 `python -B verify.py`。ESP-Hi 和储物柜还需要 C11 编译器，Linux 可指定 `--cc gcc` 或 `--cc clang`，Windows 可在 Visual Studio 开发者命令提示符中指定 `--cc cl`。

**公开范围**　ESP-Hi 的控制与滤波、储物柜的评分函数由留存工程移植。串口回放、标定示例和测试在整理作品时补充。演示输入均为合成数据，实机识别率、抓取成功率和闭环控制性能需要单独测量。

[目录链接检查](https://github.com/202341052062/robotics-portfolio/actions/workflows/catalog.yml)会核对本目录的图文路径和独立仓库中引用的源码文件。每个项目的编译与运行结果见上方对应的自动测试。

## 团队作品与机械结构

<table><tr>
<td width="33%" valign="top"><a href="stairs/README.md"><img width="300" src="stairs/images/stairs.webp" alt="攀登者"></a><br><b><a href="stairs/README.md">攀登者</a></b><br>三段式机身 · 丝杆升降 · 超声测距</td>
<td width="33%" valign="top"><a href="crawler/README.md"><img width="300" src="crawler/images/crawler.webp" alt="穿梭者"></a><br><b><a href="crawler/README.md">穿梭者</a></b><br>仿生足 · 齿轮传动 · N20 减速电机</td>
<td width="33%" valign="top"><a href="field/README.md"><img width="300" src="field/images/field.webp" alt="Master Farmer"></a><br><b><a href="field/README.md">Master Farmer</a></b><br>K210 · 视觉识别 · 双机械臂</td>
</tr></table>

点击图片查看结构与动作分解。这三项收录团队原型和图文记录，未公开完整固件。

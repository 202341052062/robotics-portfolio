# 郑汪楠 · 嵌入式与机器人

集美大学诚毅学院 · 通信工程 · 2027 届

[浏览个人网站](https://wangnan-robotics.partedtomato.chatgpt.site/)　·　[查看竞赛与成果](https://wangnan-robotics.partedtomato.chatgpt.site/#honors)　·　[下载四个独立项目的源码](https://wangnan-robotics.partedtomato.chatgpt.site/robotics-portfolio.zip)

我用 C 开发主控程序，用 Python 检查传感器和通信数据。这里按项目整理了原型、机械结构、网页界面与代码。每个代码仓库都有本地演示、自动测试和实现说明。

## 四个代码仓库

<table>
<tr>
<td width="50%" valign="top"><a href="https://github.com/202341052062/esp-hi-robot"><img src="images/esp-hi.webp" width="440" alt="ESP-Hi 桌面智宠"></a><br><br><strong><a href="https://github.com/202341052062/esp-hi-robot">ESP-Hi 桌面智宠</a></strong><br>双轮平衡与音频传输。查看主控板、底盘分解图和分帧程序。<br><br><a href="https://github.com/202341052062/esp-hi-robot">源码</a>　·　<a href="https://github.com/202341052062/esp-hi-robot/actions">测试</a>　·　<a href="https://wangnan-robotics.partedtomato.chatgpt.site/#project-esp-hi">图集</a></td>
<td width="50%" valign="top"><a href="https://github.com/202341052062/stm32-smart-cabinet"><img src="images/cabinet-2.webp" width="440" alt="智能储物柜"></a><br><br><strong><a href="https://github.com/202341052062/stm32-smart-cabinet">智能储物柜</a></strong><br>从柜端接线到 Web 页面。查看振动预警、门禁状态和历史趋势。<br><br><a href="https://github.com/202341052062/stm32-smart-cabinet">源码</a>　·　<a href="https://github.com/202341052062/stm32-smart-cabinet/actions">测试</a>　·　<a href="https://wangnan-robotics.partedtomato.chatgpt.site/#project-cabinet">图集</a></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://github.com/202341052062/vitaseeker"><img src="images/vitaseeker.webp" width="440" alt="VitaSeeker 救援机器人"></a><br><br><strong><a href="https://github.com/202341052062/vitaseeker">VitaSeeker 救援机器人</a></strong><br>用视觉、声音和雷达提供目标线索。查看履带机构与多传感器提示规则。<br><br><a href="https://github.com/202341052062/vitaseeker">源码</a>　·　<a href="https://github.com/202341052062/vitaseeker/actions">测试</a>　·　<a href="https://wangnan-robotics.partedtomato.chatgpt.site/#project-vitaseeker">图集</a></td>
<td width="50%" valign="top"><a href="https://github.com/202341052062/dual-arm-home-robot"><img src="images/dual-arm-2.webp" width="440" alt="双剑合“臂”家庭机器人"></a><br><br><strong><a href="https://github.com/202341052062/dual-arm-home-robot">双剑合“臂”家庭机器人</a></strong><br>从图像坐标到夹取动作。查看夹爪、舵机关节和固定平面标定。<br><br><a href="https://github.com/202341052062/dual-arm-home-robot">源码</a>　·　<a href="https://github.com/202341052062/dual-arm-home-robot/actions">测试</a>　·　<a href="https://wangnan-robotics.partedtomato.chatgpt.site/#project-dual-arm">图集</a></td>
</tr>
</table>

### 在电脑上运行

选择一个仓库，下载并解压后进入该仓库根目录。四个项目都可用 Python 3.10 或以上版本运行，不需要接入设备。

```sh
python -B demo.py
```

完整测试使用各仓库的 `verify.py`。ESP-Hi 和智能储物柜的完整测试还需要 C11 编译器。合成数据用于验证局部逻辑，无法据此推算实机性能。

## 团队作品

<table><tr>
<td width="33%" valign="top"><a href="stairs/README.md"><img width="300" src="stairs/images/stairs.webp" alt="攀登者"></a><br><b><a href="stairs/README.md">攀登者</a></b><br>三段式机身 · 丝杆升降 · 超声测距</td>
<td width="33%" valign="top"><a href="crawler/README.md"><img width="300" src="crawler/images/crawler.webp" alt="穿梭者"></a><br><b><a href="crawler/README.md">穿梭者</a></b><br>仿生足 · 齿轮传动 · N20 减速电机</td>
<td width="33%" valign="top"><a href="field/README.md"><img width="300" src="field/images/field.webp" alt="Master Farmer"></a><br><b><a href="field/README.md">Master Farmer</a></b><br>K210 · 视觉识别 · 双机械臂</td>
</tr></table>

这三项收录了团队原型与结构设计，点击图片可以查看相关动作和部件。图文记录中未提供完整固件。

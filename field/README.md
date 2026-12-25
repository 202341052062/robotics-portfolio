# Master Farmer

团队竞赛项目 · K210 / 视觉识别 / 双机械臂

交错种植时，相邻行可能种着不同作物。田间管理机器人先看清目标，再让机械臂对准作业位置。

底盘沿种植行移动。视觉模块标出果实位置，机械臂靠近目标，操作者也可以通过遥控界面查看画面、调整位置。

## 视觉和双臂各负责哪一步？

画面中的目标框提供图像位置。要把机械臂移向作物，还需要处理底盘相对位置和末端可达范围。图集记录模拟作物场景下从识别到接近的动作，以及操作者看到的远程界面。

<table>
<tr><td width="50%" valign="top"><img alt="模拟田间" src="images/field.webp" width="400"><br><b>模拟田间</b><br>两侧摆放不同的模拟作物，机器人在行间调整姿态并伸出机械臂。</td><td width="50%" valign="top"><img alt="识别画面" src="images/field-2.webp" width="400"><br><b>识别画面</b><br>屏幕上的方框标出果实所在区域，为机械臂提供定位线索。</td></tr>
<tr><td width="50%" valign="top"><img alt="末端靠近" src="images/field-3.webp" width="400"><br><b>末端靠近</b><br>机械臂末端接近模拟果实，展示从识别到实际动作的衔接。</td><td width="50%" valign="top"><img alt="远程操控" src="images/field-4.webp" width="400"><br><b>远程操控</b><br>操作者查看环境信息和现场图像，并通过手机调整底盘位置。</td></tr>
</table>

2025 年国际大学生智能农业装备创新大赛优秀奖（团队）


[查看项目图集](https://wangnan-robotics.partedtomato.chatgpt.site/#project-field)　[备用图集](https://202341052062.github.io/robotics-portfolio/#project-field) · [返回总目录](../README.md)

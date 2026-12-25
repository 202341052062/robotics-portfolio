# 智能储物柜

[项目目录](../README.md)　/　[独立仓库](https://github.com/202341052062/stm32-smart-cabinet)　/　[完整图集](https://wangnan-robotics.partedtomato.chatgpt.site/#project-cabinet)　[备用图集](https://202341052062.github.io/robotics-portfolio/#project-cabinet)　/　[自动测试](https://github.com/202341052062/stm32-smart-cabinet/actions/workflows/check.yml)

综合实训课程设计 · STM32 / ESP32 / Web

我把环境与门禁数据接到监控页面。切换授权开门和异常开门两组输入，可以看到门磁和闯入标志各自的作用。

## 对照三次开门

[打开交互回放](https://202341052062.github.io/robotics-portfolio/cabinet-replay.html#authorized)，从第 9 条开始点击“下一条”，展开串口报文。`d` 表示门开，`i` 表示闯入标志，`rs` 表示评分，`sc` 表示主要来源。

| 用例 | d / i | rs / sc | 解释 |
| --- | --- | --- | --- |
| 09 授权开门 | 1 / 0 | 18 / 10 | 撤防分项高于授权开门的门磁分项 |
| 10 异常开门 | 1 / 1 | 90 / 5 | 闯入规则将评分提至 90 |
| 11 烟雾与闯入同时出现 | 1 / 1 | 90 / 3 | 两个分项并列，先遇到的烟雾成为主要来源 |

## 从代码追到页面

1. [模拟输入](https://github.com/202341052062/stm32-smart-cabinet/blob/main/cabinet/fixture.c)把不同的门禁状态送入 [Fuzzy_Eval](https://github.com/202341052062/stm32-smart-cabinet/blob/main/cabinet/fuzzy.c)。查看第 6 步的事件下限和第 8 步的来源选择。
2. [流式解析](https://github.com/202341052062/stm32-smart-cabinet/blob/main/cabinet/stream.py)保留未结束的行，遇到换行再解析。超长行会丢弃至换行，避免把尾部误收成新记录。
3. [联测程序](https://github.com/202341052062/stm32-smart-cabinet/blob/main/cabinet/check_fixture.py)检查 C 输出、Python 解码和回放中的 12 条报文，另行验证三种读取粒度。

回放使用合成输入。`#T` 中没有刷卡身份和温湿度有效位，无法只看这一行还原授权过程或判断零值是否有效。

[![智能储物柜](../images/cabinet-2.webp)](https://wangnan-robotics.partedtomato.chatgpt.site/#project-cabinet)

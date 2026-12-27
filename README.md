# Antigravity 对话管理

在 Antigravity 左侧按项目整理对话，快速找到正在运行和刚刚完成的任务。一个项目可以收纳来自不同工作区的对话，**移动对话不会改变它的工作区**。

![对话管理功能示意图。把对话拖入项目，在已中断标签中找到并继续任务。](docs/images/projects.png)

## 选择安装方式

| 使用场景 | 安装方式 |
| --- | --- |
| 已安装 AEL 或希望同时使用多个扩展 | [AEL v1.0.2](https://github.com/FebFrost/antigravity-extension-loader#readme) 随附对话管理 v2.0.2。打开「设置 → 扩展 → 对话管理」配置功能，点标题旁的 GitHub 链接可返回本仓库。 |
| 只需要旧版独立补丁 | [下载 v1.4.0 独立安装包](https://github.com/FebFrost/antigravity-conversation-manager/releases/download/v1.4.0/Antigravity-ConversationManager-v1.4.0.zip)，按下方独立版步骤安装。 |

两种方式任选一种。迁移前先回滚旧版。AEL 版沿用独立版的分组和偏好文件。此仓库保留独立版源码，[AEL 版源码](https://github.com/FebFrost/antigravity-extension-loader/tree/v1.0.2/extensions/conversation-manager)随加载器维护。

[图文手册](docs/guide.md) · [更新记录](CHANGELOG.md)

适用于 **Windows · Antigravity 2.43.1 · Node.js 24**。这是非官方本地补丁，安装时会备份并修改客户端的 `app.asar`。其他版本尚未适配。

## 中断提醒与一键继续

任务异常中断时，项目和下方列表会在对话左侧显示红色感叹号。点「已中断」查看所有中断的任务，点 **红色感叹号** 在原对话发送「继续」。只想查看记录时，请点标题。

<img src="docs/images/interrupted.png" width="348" alt="模拟项目中的中断标记和已中断列表">

提醒默认打开，可在 **设置 → 扩展 → 对话管理 → 对话状态** 关闭。[查看判断条件和限制](docs/guide.md#interrupted)

## 扩展设置

打开 **设置 → 扩展 → 对话管理**，可调整自动收纳、项目底色、操作方式与完成提醒。关闭总开关后，侧栏恢复原生布局，分组仍会保留。

![Antigravity 2.43.1 中文客户端的扩展设置](docs/images/settings.jpg)

## 从侧栏开始

<table>
<tr>
<td width="43%" valign="top"><img src="docs/images/sidebar.png" width="348" alt="两个用颜色区分的项目，下方显示运行中、空闲和 1 条新完成提醒"></td>
<td valign="top">

### 把相关对话放在一起

点「对话管理」旁的 **＋** 创建项目。从下方列表拖入对话，或点项目的 **··· → 添加已有对话** 批量收纳。

### 给新对话预选目录

点项目的 **··· → 编辑** 设置默认工作区和底色。再点项目行的 **＋**，就能沿用这个目录，或只为本次对话换一个目录。

### 找到刚完成的任务

示例中有 8 条对话，2 条运行中、6 条空闲。红色的 **1** 表示其中 1 条刚完成。点「空闲」查看并清除提醒。

### 继续整理

双击标题改名，右键可改色、Fork 或移出项目。点「原生」可返回客户端原有列表。

</td>
</tr>
</table>

## 一次整理多条对话

点击「对话管理」，筛选「未分组」，勾选需要移动的对话，再选择目标项目。图中把「首页加载性能」和「图标资源导出」一起移到「工作室官网」。

<img src="docs/images/batch.png" width="524" alt="在批量管理面板选择两条未分组对话并移至工作室官网">

以上侧栏和批量整理截图使用 v1.2.1 补丁在隔离测试页面中渲染，项目名、标题、路径和运行状态均为演示数据。

## 独立版安装和升级

1. 保存工作，从托盘完全退出 Antigravity。已安装旧版补丁时，先运行旧版目录中的 `Rollback.cmd`，分组数据会保留。
2. 将 Windows 安装包完整解压到独立目录，双击 `Install.cmd`。
3. 启动客户端，在左侧找到「对话管理」。请保留解压目录及安装备份，以便[回滚](docs/guide.md#rollback)。

**隐私提示**　项目名、工作区路径、对话标题、ID 和颜色保存在本机明文文件中。同一 Windows 用户切换账号后可能仍会看到之前的分组。详见[数据与兼容性](docs/guide.md#data)。

## 自动化测试

在仓库根目录运行，使用模拟数据和临时目录。

```sh
node --test tests/storage.test.cjs
python -m pip install playwright
python -m playwright install chromium
python tests/sidebar.py
python tests/iteration.py
python tests/settings.py
```

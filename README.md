# Antigravity 对话管理 v1.1.0

适用于 Windows 桌面版 Antigravity 2.43.1 默认安装位置。它是本地非官方补丁，更新客户端后可能失效。已安装时无需重复安装。

[下载 Windows 安装包](https://github.com/FebFrost/antigravity-conversation-manager/releases/download/v1.1.0/Antigravity-ConversationManager-v1.1.0.zip) · [更新记录](CHANGELOG.md)

## 管理对话

点击左侧「插件」下方的「对话管理」。按标题搜索，按全部、未分组或项目筛选。点标题打开，勾选可批量收纳。底部可直接命名新项目、移动到已有项目或移出项目。搜索会保留勾选，提交前请核对数量。
右侧 ＋ 可以先建空项目。项目旁的 ＋ 添加对话，··· 改名或删除项目，× 将单条对话移出。只调整分组，保留原始列表和工作目录。子任务不单列。
列表读取当前客户端已加载的主对话。分组使用对话 ID 和收纳时的标题，改名后可重新收纳以更新。已删除的对话可能需要手动移出。
项目名称、标题与 ID 以明文保存在 %APPDATA%\Antigravity\local-projects-v1.json。相同 Windows 用户的客户端配置共用分组，切换账号可能看到之前的标题。无云同步，不支持 SSH 窗口。

## 安装与恢复

需要 Node.js 24。保存工作并完全退出客户端。旧版先用其原目录中的 Rollback.cmd 回滚。将新版 ZIP 完整解压，运行 Install.cmd。启动后等待客户端和语言包加载完毕。
保留安装目录下生成的 build 文件夹和 resources 下的 app.asar.local-projects-*.backup。需要还原时完全退出客户端，再从当初安装的目录运行 Rollback.cmd。回滚保留本地分组和语言偏好。文件哈希有变化时请勿强行替换新版客户端。
安装器基于Antigravity-file-actions-v1.0.4 的 patch.cjs 调整。请勿分发包含客户端副本的 build 文件夹。


## 开发与测试

在仓库根目录运行以下命令。存储测试使用临时目录，界面测试在模拟侧栏中运行。两者均不需要启动真实客户端。

```sh
node --test tests/storage.test.cjs
python -m pip install playwright
python -m playwright install chromium
python tests/sidebar.py
```

本版本保留构建器原有的 1.0.0 内部标记，用于检测重复安装。发布版本以 Git 标签为准。仓库和发布包均不含官方客户端。

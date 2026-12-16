# Codex 额度悬浮窗

[English README](README.md)

<p align="center"><img src="docs/images/zh/overview.png" alt="Codex 额度悬浮窗总览" width="1100"></p>

<p align="center"><strong>安静、离线优先的 Codex 额度与任务状态伴侣。</strong></p>

<p align="center">
  <a href="https://github.com/nf2huochao/Codex-QuotaOrb/releases">下载 Windows / Apple Silicon Mac 版</a> ·
  <a href="https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.1.1">v1.1.1 发行版</a> ·
  <a href="LICENSE">MIT 许可证</a>
</p>

Codex 额度悬浮窗把需要随时关注的信息放在 Codex 旁边，不会变成另一个聊天客户端。Windows 或 macOS 桌面端用小型悬浮窗显示额度，详情页集中展示完整信息，同一 Wi‑Fi 下的手机可以通过内置局域网网页查看同一份快照。

## 匿名设备统计 · 开发版

**新装首次使用默认开启，升级保留原有设置。** 可在「设置 → 行为 → 参与匿名设备统计」关闭。若清空所有应用数据，下次启动会被视为首次使用。已发布的 v1.1.1 安装包仍默认关闭。

开启后，桌面端在启动时及每 5 分钟向 Cloudflare 发送随机安装编号、系统和版本。Cloudflare 会处理 IP 等网络信息。私人后台按编号哈希去重，近 10 分钟有上报算在线，不代表真实人数。关闭后清除本地编号、停止上报，已提交记录保留。不发送额度、对话或账号信息。

## v1.1.1 本次更新

修复匿名统计开关首次打开时缺少说明、切换语言时文字未更新的问题。该版本默认关闭。更新检查和下载支持读取系统代理设置。 如果旧版无法连接 GitHub，请从下方下载并手动安装一次。

### 延续 v1.1.0 的功能

更新圆球与长条的主题配色和任务摘要；详情页增加额度进度条，已完成任务可折叠。设置新增匿名设备统计，默认关闭。


双击悬浮球展开长条，再双击长条查看详情。旧版可在设置中检查更新，由你决定是否安装。

[Windows x64 · EXE](https://github.com/nf2huochao/Codex-QuotaOrb/releases/download/v1.1.1/Codex._1.1.1_x64-setup.exe) · [Apple Silicon · DMG (测试版)](https://github.com/nf2huochao/Codex-QuotaOrb/releases/download/v1.1.1/Codex._1.1.1_aarch64.dmg) · [完整更新记录](CHANGELOG.md)

## 为什么做它

Codex 工作时会产生很多有用状态，但额度、重置时间和任务进度很容易被其他窗口遮住。本项目把这些状态整理成安静、易扫读的伴侣：

- **本地优先：**读取本机可获得的 Codex 状态，不上传提示词、会话正文、密码或文件。
- **一份快照，多种界面：**悬浮球、胶囊、桌面详情页和手机网页使用同一份任务、额度和 Token 快照。
- **重点照顾手机：**桌面端配对一次，手机打开局域网地址，即使离开电脑也能继续查看状态。

## 界面截图

截图来自当前源码，使用示例数据。**桌面新界面尚未包含在 v1.1.1 安装包中。** 手机局域网页面沿用原布局。

### 桌面详情页

<p align="center"><img src="docs/images/zh/desktop-details.png" alt="Codex 额度悬浮窗桌面详情页" width="620"></p>

5 小时和本周剩余额度并排显示，待处理任务排在最前。点击任务可查看完整内容。“18 分钟前”表示最近一次活动时间，不是任务总耗时。已完成任务和重置预测均可折叠。

### 手机局域网网页

<p align="center"><img src="docs/images/zh/mobile-lan-preview.png" alt="Codex 额度悬浮窗手机局域网网页" width="320"></p>

手机网页是同一份主机快照的响应式浏览器界面，不需要安装手机 App。保持 Windows 或 macOS 端运行，在同一 Wi‑Fi 下配对一次即可反复打开。

### 悬浮视图

<p align="center"><img src="docs/images/zh/desktop-orb.png" alt="桌面悬浮球" width="116"> <img src="docs/images/zh/desktop-capsule.png" alt="桌面胶囊" width="524"></p>

双击悬浮球展开胶囊，双击胶囊打开详情页，双击详情页标题返回悬浮球。

### 设置页

<p align="center"><img src="docs/images/zh/settings.png" alt="Codex 额度悬浮窗设置页" width="620"></p>

设置页集中提供主题、开机自启、始终置顶、匿名设备统计、诊断报告、更新、仓库和联系入口。

## 历史版本

[v1.0.6 会话过滤与 v1.0.5 诊断报告等更新](CHANGELOG.md)

## v1.0.4 本次更新

- 更稳定地发现和更新任务状态，包括修改时间不变、分批写入的会话记录。
- 额度刷新不再回退较新的任务状态；没有新记录时显示状态待确认，不猜测任务已完成。
- 改进 Pro 额度兼容和服务错误提示；Codex 升级后自动重新寻找程序位置。
- 修复手机重新配对与刷新反馈，改进英文窄屏显示和配对安全。
- 软件更新先显示新版本，确认后才安装。详细内容见[版本记录](CHANGELOG.md)。

## v1.0.3 本次更新

- 增加 Codex 路径自动检测和手动指定，Windows 优先使用当前 npm 安装版本。
- Codex 用量接口超时时仍保留最新额度显示，旧用量保留并自动重试。
- 错误提示区分超时、网络、登录和协议问题。
- 增加 Apple Silicon macOS `.app` 和 `.dmg` 测试包，共用额度、重置预测、配对和手机网页体验。
- 发布带签名的 Windows 安装包，以及 `latest.json` 和 `.sig` 更新签名；“检查更新”现在直接使用 GitHub 发行版清单。
- macOS 测试包暂未签名和公证，首次打开时可能需要在“系统设置 → 隐私与安全性”中允许。

## v1.0.2 本次更新

- 近期趋势改为一条平滑静态曲线，移除最后光点及其他点状动态效果。
- 7 个日期标签按每天时间段居中，桌面端和手机端统一使用正常、易读的界面字体。
- 保留 168 个小时悬停区域，可查看日期和额度；未来时间未到达前不绘制曲线。
- 自述文件改用真实的中文桌面端和手机端界面截图。

## 功能特性

### 额度一眼可见

- 显示周剩余百分比和重置日期。
- Plus 用户独立显示 5 小时额度和重置时间；更高套餐保持原有额度展示方式。
- 胶囊使用简短标签：周剩余、5 小时额度。
- 本日 Token 保留日期显示，不与额度计算混用。

### 按重置周期记录趋势

近期趋势从识别出的周额度重置边界开始计算，固定保留完整 7 天时间轴（168 个小时位置），并保存到本地，关闭再打开不会清空本周期。

- 一条平滑曲线展示已观测到的额度变化。
- 未来时间在到达前保持空白；沿用额度只延伸到最近一个已观测时间。
- 每个周期的第一个点固定为 100%；起始阶段没有记录的时间沿用 100%。
- 鼠标悬停每个小时区域可查看日期、时间、额度，以及“真实采样/沿用”来源。
- 单独的“查看上一周期”按钮用于查看已保存的上一周期；没有数据时显示“无数据”。

### Codex 重置预测

桌面详情页和手机网页提供紧凑的 [codex.lunarwerx.com](https://codex.lunarwerx.com/) 公开数据专栏：

- 未来 24 小时重置概率；
- 距上次重置的时间；
- 近 30 天重置次数；
- 平均等待时间；
- 最近一次重置时间；
- 来源网址和“查看证据”按钮。

专栏显示数据更新时间，数据过期时会明确标记。这是公开数据辅助，不代表 Codex 的保证时间。

### 任务与配对

- 任务状态显示执行中、需要处理、已完成/可验收或无活跃任务。
- 保留任务原文，只翻译状态标签和界面说明。
- 配对设置提供四位配对码、局域网地址、复制配对码、重新测试连接和重置配对。
- 桌面端和手机端使用同一份任务快照与状态统计。

### 主题与行为

设置页提供四种低饱和、层次协调的主题：

- 松柏鼠尾草
- 雾蓝石板
- 灰紫梅子
- 夜幕石墨

同时支持中英文切换、开机自启、窗口始终置顶和检查更新。额度或任务发生变化时，状态点使用低频呼吸提醒，不持续打扰；页面切换、按钮和加载反馈保持短促，并遵循系统的减少动态效果设置。

### 更新

“更新数据”会明确显示正在更新、更新成功或暂时失败。托盘菜单提供“检查更新”。

Windows 和 Apple Silicon macOS 发行流程由 GitHub Actions 构建。Windows 发布安装包及独立的更新签名；macOS 发布 `.app` / `.dmg` 和更新文件。macOS 测试包未通过 Apple 公证，首次打开时可能需要在系统设置中允许。

## 安装

1. 从 [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases) 下载 Windows x64 安装包或 Apple Silicon macOS `.dmg`。
2. Windows 运行 `.exe`；macOS 打开 `.dmg` 后将应用拖入“应用程序”。若测试包被拦截，请在“系统设置 → 隐私与安全性”中允许。
3. 启动 Codex，再启动 Codex 额度悬浮窗。
4. 在详情页打开“配对”，复制或扫描局域网地址，在同一 Wi‑Fi 的手机上输入四位配对码。

当前稳定版是 [v1.1.1](https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.1.1)，旧版本仍保留，不会被覆盖。

## 工作方式

悬浮界面和详情页共用内存中的 `SnapshotStore`。本机会话监听器和 Codex app-server 提供任务、额度和用量状态；当宿主提供生命周期 Hook 时，还可以补充提示、权限、停止和会话结束信号。局域网服务只向已配对设备提供同一份快照，不充当云端中转。

趋势数据保存在本机。由重置时间生成的周期标识会开启新的 7 天记录；每次成功采样都按小时和来源保存。未来时段不绘制曲线，过去但没有新采样的位置沿用最后已知额度。

## 隐私与边界

- 默认只读本机 Codex 状态，不收集或上传提示词、命令、凭据、会话正文或文件内容。
- 每次启动会访问 GitHub 检查一次软件版本；同一新版本只自动提醒一次，安装仍需用户确认。
- 手机网页仅限局域网访问，需要运行悬浮窗的电脑保持开机；没有内置公网隧道或云端账户同步。
- Codex 提供可操作的审批请求时，可在桌面详情页手动批准或拒绝；其他情况请返回 Codex 处理。悬浮窗不会自动批准。
- 重置预测来自 LunarWerx 公开数据，可能过期或暂时不可用。
- 更新签名私钥只应保存在 GitHub Actions Secrets，绝不提交到仓库。

## 平台支持

| 界面 | 支持情况 |
| --- | --- |
| Windows 桌面端 | Windows 10/11 x64 |
| macOS 桌面端 | Apple Silicon（aarch64），测试包 |
| 手机浏览器 | 同一 Wi‑Fi 下的现代 iPhone、Android、平板和 Kindle 浏览器 |
| Linux 原生悬浮窗 | 暂不支持 |
| 公网远程访问 | 暂不支持 |

## 开发

需要 Node.js 和 Rust。Windows 本机构建还需要 Windows C++ 构建工具；macOS 本机构建需要 Xcode Command Line Tools。

```powershell
npm.cmd install
npm.cmd test
npm.cmd run build
npm.cmd run tauri dev
```

本地构建 Windows 安装包：

```powershell
npm.cmd run tauri build
```

签名和更新配置见 [`docs/release-signing.md`](docs/release-signing.md)。

## 许可证

本项目采用 [MIT License](LICENSE)。第三方依赖仍受其各自许可证约束。

## 链接

- [GitHub 仓库](https://github.com/nf2huochao/Codex-QuotaOrb)
- [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases)
- [Codex 重置预测来源](https://codex.lunarwerx.com/)
- 联系邮箱：[huochao1210@gmail.com](mailto:huochao1210@gmail.com)

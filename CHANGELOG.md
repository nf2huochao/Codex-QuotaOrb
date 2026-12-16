# Changelog / 版本记录

All notable changes to Codex QuotaOrb are documented here in Chinese and English.

Codex 额度悬浮窗的主要新增、改进和修复均在此以中英文记录。

## v1.1.2 — 2026-12-16

- 新装首次使用默认开启匿名设备统计，升级保留原设置。关闭后清除本机随机编号并记住关闭状态。
- Device statistics default to on for new profiles only. Upgrades preserve preferences. Turning reporting off clears the local installation ID and saves the off state.
- 桌面详情页并排显示 5 小时和本周额度，按状态汇总任务，待处理任务优先；点击查看完整内容，已完成任务和重置预测可折叠。趋势日期按天居中。
- 调整英文标题、操作按钮和设置说明，避免窄窗口换行或遮挡。同步刷新中英文 README 的头图和界面截图。
- Desktop details now compare five-hour and weekly balances and put pending tasks first. Open task text in a dialog, collapse completed tasks or the forecast, and read centered dates below the trend.
- Adjusted English labels and controls for narrower windows. Refreshed both README banners and screenshot sets.

## v1.1.1 — 2026-12-16

- 修复匿名统计开关首次打开时缺少说明、切换语言时文字未更新的问题。默认关闭。更新检查和下载支持读取系统代理设置。
- Fixed the missing statistics label on first open and after switching languages. Reporting stays off by default. Update checks and downloads now support system proxy settings.
- 旧版如无法检查更新，请手动安装一次 v1.1.1。 / If your old version cannot check for updates, install v1.1.1 manually once.

## v1.1.0 — 2026-12-16

- 更新圆球与长条的主题配色和任务摘要；详情页增加额度进度条，已完成任务可折叠。设置新增匿名设备统计，默认关闭。
- Refreshed orb and capsule with theme colors and a task summary. Details now show quota bars and collapsible completed tasks. Optional device statistics are off by default.
- 统计按安装编号去重，最近 10 分钟有上报视为在线，不代表实际人数。关闭后停止发送、清除本地编号，不追溯删除已提交的记录。
- Online means a consenting installation reported in the last 10 minutes, not a unique person. Disabling stops reports and clears the local ID, not past records.

## v1.0.6 — 2026-10-15

Rebuilt on 2026-10-16 / 2026-10-16 覆盖重建：统一按已确认会话来源过滤日志、Hook、轮询和缓存任务，内部及未知来源会话不再进入普通列表或计数。已安装旧1.0.6的用户需要手动下载安装，版本号未变，不会触发版本升级提示。 / The rebuilt package admits only verified public sessions across every snapshot ingress. Existing 1.0.6 installations require a manual reinstall because the version number is unchanged.

### Fixed / 修复

- Filter internal Guardian approval-review sessions out of the task list and task counts using session provenance metadata. They no longer appear as completed tasks awaiting acceptance. / 根据会话来源标记过滤 Guardian 内部操作审批会话，不再把它们计入普通任务或显示为“已完成，可验收”。
- Preserve ordinary user conversations, including conversations titled “Guardian review”, and other worker sessions. / 保留普通用户对话（包括标题为“Guardian review”的对话）及其他工作代理会话。
- Cover bounded large-log reads, incremental completion updates and task-registry filtering with a regression test. / 回归验证有界大日志读取、增量完成事件及任务注册表过滤。

## v1.0.5 — 2026-10-05

### Fixed / 修复

- Local task synchronization now timestamps valid execution and reasoning independently of request text or token values. Bounded large-log reads can recover active tasks when the initial request was skipped. Usage records support both total_token_usage and token_usage_record without reviving completed tasks. / 本地任务同步依据有效执行与推理记录更新时间，不再依赖请求文字或 Token；有界读取大日志时，即使跳过最初请求也能恢复活跃任务。兼容两类实际用量记录，统计数据不会复活已结束任务。

- Enforce the pairing cooldown before validating further guesses; resetting pairing clears the cooldown. / 配对连续输错五次后暂停校验一分钟，避免继续猜测绕过限制；重置配对可清除等待。
- Disable settings controls during initial loading and writes to prevent stale reads and overlapping changes. Failed writes restore the switch state. / 设置读取和保存期间禁用对应控件，避免旧值覆盖和连续操作冲突；保存失败恢复开关状态并提示。
- Hide the previous diagnostic report when generating a replacement, and allow a failed window resize to be retried. / 重新生成诊断报告时隐藏旧报告，避免把旧结果误认为新结果；窗口尺寸调整失败后允许重试。

### Added / 新增

- Added a one-click, local diagnostic report in desktop Settings. It is saved to Downloads and previewed before the user decides whether to share it. The report uses an explicit allowlist of version, platform, connection, timestamps, status, task counts and Hook delivery totals; it excludes conversation text, task titles, identifiers, credentials, paths and raw errors. / 桌面设置页新增一键生成本地诊断报告，保存到“下载”文件夹并显示内容，由用户检查后自行决定是否发送。报告只列软件版本、平台、连接、时间、状态、任务数量与 Hook 投递统计，不含对话、任务名称、标识符、凭据、路径或原始错误。
- The desktop app checks for a new version once shortly after each launch. It only prompts when a new version is found, never installs without confirmation, and does not run periodic checks. / 桌面软件每次启动后仅检查一次新版本；只有发现新版本才提醒，安装仍需确认，不进行定时检查。

## v1.0.4 — 2026-09-23

### Fixed / 修复

- Task discovery now follows growing session files even when Windows does not update their modification time. Partial records are read only after completion, and old usage records no longer incorrectly mark finished tasks as running. / 即使 Windows 未更新会话文件修改时间，也能持续发现新增对话记录；未写完的记录不会误读，旧用量记录也不会把已完成任务重新标为运行中。
- Quota refreshes no longer overwrite newer task states. Waiting-for-input and completed states are kept more reliably; when Codex emits no new evidence, the task is shown as unconfirmed instead of being guessed complete. / 额度刷新不再覆盖较新的任务状态；等待输入和完成状态更稳定；Codex 没有新记录时显示状态待确认，不猜测任务已结束。
- Pro quota responses and service errors are handled more accurately. Unknown service failures are not mislabeled as protocol incompatibility, and the Codex executable is rediscovered after an upgrade. / 更准确处理 Pro 额度响应和服务错误；未知故障不再误报协议不兼容，Codex 升级后会重新寻找程序位置。
- Fixed phone re-pairing, stale refresh feedback, English number formatting and narrow-screen messages. Pairing attempts are limited, and resetting pairing closes old live connections. / 修复手机重新配对、旧数据误报刷新成功、英文数字及窄屏提示；限制配对码试错次数，重置配对后关闭旧连接。
- Checking for an app update now shows the available version before installation and asks for confirmation. / 检查软件更新先显示可用版本，用户确认后才安装。

### Verification / 验证

- Local Rust, frontend and browser interaction tests passed. macOS hardware and installed-package behavior have not been verified in this round. / 本地 Rust、前端和浏览器交互测试通过；本轮尚未在 macOS 真机和已安装发行包上验证。

## v1.0.3 — 2026-09-13

### Fixed / 修复

- Codex binary discovery now prefers the current npm-installed executable on Windows, with a user-selected path override and automatic fallback. / Windows 现在优先使用 npm 安装的当前 Codex，支持用户指定路径并保留自动回退。
- A temporary `account/usage/read` timeout no longer blocks fresh quota values; the previous usage value is retained and retried. / `account/usage/read` 暂时超时不会再阻止最新额度显示，旧用量会保留并自动重试。
- Timeout, network, login, and protocol failures now receive distinct diagnostics. / 超时、网络、登录和协议错误现在分别提示。

## v1.0.2 — 2026-09-04

### Improved / 改进

- Replaced the recent-trend point/dash presentation with one smooth static curve; removed the final light point and other point animations. / 近期趋势由点状、虚线展示改为一条平滑静态曲线，移除最后光点和其他点状动态效果。
- Centered the seven date labels within their daily time ranges and changed them to a normal, readable UI font on desktop and mobile. / 7 个日期标签按每天时间段居中，并在桌面端和手机端改用正常、易读的界面字体。
- Kept all 168 hourly hover columns and date/quota details while future hours remain unpainted until they arrive. / 保留 168 个小时悬停区域及日期、额度详情，未来时间到达前不绘制曲线。
- Updated the English and Chinese README files with matching real desktop and mobile screenshots. / 更新中英文自述文件，分别使用对应语言的真实桌面端和手机端截图。

### Scope / 范围

- Task status, Token, plan, weekly quota, pairing, reset forecast, and reset-credit logic remain unchanged. / 任务状态、Token、套餐、周额度、配对、重置预测和可用重置机会逻辑保持不变。

### Release notes / 发行说明

- Windows x64 installer and updater artifacts are published on [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.0.2) when repository signing secrets are available. / 配置仓库签名 Secrets 后，Windows x64 安装包和更新文件会发布到 [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.0.2)。

## v1.0.1 — 2026-09-04

### Fixed / 修复

- Published a versioned Windows installer and updater manifest so existing v1.0.0 installations can update normally. / 发布带新版本号的 Windows 安装包和更新清单，使现有 v1.0.0 安装可以正常更新。
- Corrected the updater manifest download URL field for future releases. / 修正后续发行版更新清单中的安装包下载地址字段。

### Release notes / 发行说明

- Windows x64 installer and signed updater files are published on [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.0.1). / Windows x64 安装包和签名更新文件发布在 [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.0.1)。

## v1.0.0 — 2026-09-03

### Added / 新增

- Published the first 1.0.0 release with signed Windows updater artifacts (`latest.json` and `.sig`). / 发布首个 1.0.0 版本，并提供签名 Windows 更新文件（`latest.json` 和 `.sig`）。
- Added bilingual interface switching, coordinated themes, settings controls, and low-frequency change hints. / 增加中英文界面切换、协调主题、设置项和低频变化提醒。

### Improved / 改进

- Recent trend now follows the reset cycle, keeps a complete seven-day timeline, and distinguishes sampled, carried-forward, and future values with restrained colors. / 近期趋势按重置周期计算，保留完整 7 天时间轴，并用克制的颜色区分采样、顺延和未来数据。
- Added update-data feedback, pairing copy/retest actions, and a compact reset forecast panel for desktop and LAN web views. / 增加更新数据反馈、配对码复制与连接重测，并在桌面端和局域网网页端提供紧凑的重置预测专栏。

### Scope / 范围

- Task status, Token, plan, weekly quota, pairing data model, and reset-credit logic remain unchanged. / 任务状态、Token、套餐、周额度、配对数据模型和可用重置机会逻辑保持不变。

### Release notes / 发行说明

- Windows x64 installer and signed updater files are published on [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.0.0). / Windows x64 安装包和签名更新文件发布在 [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.0.0)。

## v0.1.9 — 2026-09-01

### Added / 新增

- Added a compact “Codex 重置预测” panel to the desktop details page and LAN mobile web view. It shows the next-24-hour reset probability, elapsed time since the last reset, resets in the last 30 days, average wait, and the latest reset time. / 在桌面详情页和局域网手机网页新增紧凑的“Codex 重置预测”专栏，显示未来 24 小时重置概率、距上次重置时间、近 30 天重置次数、平均等待时间和最近重置时间。
- Added a LunarWerx source label and “查看证据” link for the public forecast data. / 增加 LunarWerx 数据来源标识和“查看证据”链接。

### Improved / 改进

- Real sampled weekly-quota bars in the recent trend use the accent orange color; inferred or carried-forward values remain muted green. / 近期趋势中真实采样的周额度柱改用橙色，推算或沿用的数据保持低饱和绿色。
- Forecast data refreshes independently and falls back to a clear unavailable state when the public source cannot be reached. / 预测数据独立刷新，公开来源不可访问时显示明确的不可用状态。

### Scope / 范围

- This release does not change task status, Token, plan, weekly-quota, pairing, or reset-credit logic. / 本版本不改动任务状态、Token、套餐、周额度、配对或可用重置机会逻辑。

### Release notes / 发行说明

- Windows installer: [`Codex._0.1.9_x64-setup.exe`](https://github.com/nf2huochao/Codex-QuotaOrb/releases/download/v0.1.9/Codex._0.1.9_x64-setup.exe). / Windows 安装包：[`Codex._0.1.9_x64-setup.exe`](https://github.com/nf2huochao/Codex-QuotaOrb/releases/download/v0.1.9/Codex._0.1.9_x64-setup.exe)。
- Build and test verification: `npm run build` passed; 39 tests passed. / 构建与测试验证：`npm run build` 通过，39 项测试全部通过。

## v0.1.8 — 2026-08-31

### Added / 新增

- Added separate Plus five-hour quota and weekly quota labels, reset times, and remaining percentages. / 为 Plus 套餐增加 5 小时额度与周额度的独立显示、重置时间和剩余百分比。
- Added a fixed seven-day by twenty-four-hour quota view with 168 hourly slots. / 增加固定的最近 7 天 × 24 小时额度视图，共 168 个小时位置。

### Improved / 改进

- Replaced the scrollable trend strip with one compact row of slim bars whose heights show the sampled weekly quota. / 将可滚动趋势条改为一行细柱，柱高直接表示已采样的周额度变化。
- Kept all 168 slots visible on desktop and LAN mobile web views; unsampled hours remain empty instead of carrying old values. / 桌面端和局域网手机网页端始终显示完整 168 个位置，未采样小时保持空白，不沿用旧值。
- Removed the native scrollbar and wheel-based window switching from the quota trend area. / 去除额度趋势区域的原生滑轨和滚轮切换窗口。
- Restored dated Token labels and preserved the shared task snapshot across the floating island, details page, and LAN web view. / 恢复带日期的 Token 标签，并保持悬浮球、详情页和局域网网页使用同一任务快照。

### Release notes / 发行说明

- Windows installer: `Codex 额度悬浮窗_0.1.8_x64-setup.exe`. / Windows 安装包：`Codex 额度悬浮窗_0.1.8_x64-setup.exe`。
- This release is a Windows x64 test build. Signed updater artifacts require the repository signing secrets described in `docs/release-signing.md`. / 本版本为 Windows x64 测试版；签名更新文件需要按 `docs/release-signing.md` 配置仓库签名 Secrets。

## v0.1.7 — 2026-08-24

### Added / 新增

- Added a bilingual README with real desktop and LAN mobile interface previews. / 重写中英文 README，加入真实桌面界面和手机局域网界面预览。
- Documented the Windows desktop workflow, same-Wi‑Fi web observation, privacy boundaries, platform support, and current release status. / 补充 Windows 工作方式、同一 Wi‑Fi 网页观察、隐私边界、平台支持和当前更新状态。

### Improved / 改进

- Unified the desktop capsule, details page, and LAN web view around the same task snapshot and status counts. / 统一桌面长条、详情页和局域网网页的任务快照与状态计数。
- Improved local session task discovery and filtering so internal lifecycle markers do not become fake task names. / 改进本机会话任务发现与过滤，避免内部生命周期标记变成虚假任务名称。
- Removed stale local task rows when the authoritative session source no longer contains them. / 当权威会话源不再包含任务时移除残留任务行。
- Stabilized the local watcher startup path and kept quota/Token reading separate from task-state observation. / 稳定本地监听器启动路径，并将额度/Token 读取与任务状态监听分开。

### Release notes / 发行说明

- Windows installer: `Codex 额度悬浮窗_0.1.7_x64-setup.exe`. / Windows 安装包：`Codex 额度悬浮窗_0.1.7_x64-setup.exe`。
- This release is a stable test build. Signed updater artifacts require the repository signing secrets described in `docs/release-signing.md`. / 本版本为稳定测试版；签名更新文件需要按 `docs/release-signing.md` 配置仓库签名 Secrets。

## v0.1.6 — 2026-08-13

### Added / 新增

- Added transparent icon assets for the Windows shortcut, tray icon, installer, and mobile icon sets. / 为 Windows 桌面快捷方式、托盘、安装包和移动端图标新增透明背景资源。
- Added persistent same-Wi-Fi pairing support and refreshed mobile sync handling. / 增加同一 Wi-Fi 配对保持能力，并更新移动端同步处理。
- Added manual workflow dispatch for the Windows release pipeline. / 为 Windows 发布流水线增加手动触发入口。

### Improved / 改进

- Updated the application version to 0.1.6 across npm, Cargo, and Tauri metadata. / 统一更新 npm、Cargo 和 Tauri 元数据版本号至 0.1.6。
- Regenerated icon sizes from one transparent source so shortcut and tray rendering use the same visual identity. / 从同一透明源重新生成各尺寸图标，保证桌面快捷方式和托盘视觉一致。

### Scope note / 范围说明

- Removed the experimental Cloudflare deployment templates from the project scope. / 移除实验性的 Cloudflare 部署模板，不再把远程访问作为当前版本功能。

## v0.1.5 — 2026-08-12

### Added / 新增

- Added the updater manifest publication step for Windows releases. / 增加 Windows 发布时的更新清单发布步骤。

### Improved / 改进

- Stabilized release metadata and artifact upload behavior for the existing GitHub Release workflow. / 稳定现有 GitHub Release 流程的版本元数据和附件上传行为。
- Kept signing credentials in GitHub Actions secrets instead of the repository. / 将签名凭据保存在 GitHub Actions Secrets 中，不写入仓库。

## v0.1.4 — 2026-08-10

### Added / 新增

- First signed Windows auto-update build. / 首个支持签名自动更新的 Windows 构建版本。
- Floating orb, three-part capsule, and details page interaction model. / 建立悬浮球、三等分胶囊和详情页的交互模型。
- Weekly quota, task status, daily Token usage, tray controls, same-Wi-Fi pairing, and mobile web view. / 加入本周额度、任务状态、本日 Token、托盘控制、同 Wi-Fi 配对和移动网页查看。

### Improved / 改进

- Added test coverage for state transitions, no-flicker updates, pairing, and packaging smoke checks. / 增加状态切换、无闪烁更新、配对和打包冒烟测试。
- Added cream-white, sage-green, and apricot neumorphic styling. / 采用奶油白、鼠尾草绿和杏色的新拟物视觉风格。

## Compatibility and upgrade notes / 兼容与升级说明

- Windows is the supported desktop platform. / 桌面端支持 Windows。
- Installers and signed updater files are published on [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases). / 安装包和签名更新文件发布在 [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases)。
- The application requires Codex to be running locally for live state synchronization. / 要实时同步状态，需要本机 Codex 正在运行。

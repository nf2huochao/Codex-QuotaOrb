# Codex QuotaOrb

[中文说明 / Chinese README](README.zh-CN.md)

<p align="center"><img src="docs/images/en/overview.png" alt="Codex QuotaOrb overview" width="1100"></p>

<p align="center"><strong>A quiet, local-first companion for watching Codex quota and task progress.</strong></p>

<p align="center">
  <a href="https://github.com/nf2huochao/Codex-QuotaOrb/releases">Download for Windows / macOS Apple Silicon</a> ·
  <a href="https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.1.1">v1.1.1 release</a> ·
  <a href="LICENSE">MIT License</a>
</p>

Codex QuotaOrb keeps the information you need beside Codex without becoming another chat client. A small Windows or macOS HUD shows the current quota at a glance; the details view gives you the complete picture; a phone on the same Wi‑Fi can observe the same snapshot through the built-in LAN web view.

## Device statistics · development build

**New profiles start with reporting on. Upgrades keep the existing setting.** Turn it off under **Settings → Behavior → Share anonymous device statistics**. If all app data is erased, the next launch is treated as a new profile. The v1.1.1 installers still default to off.

When enabled, the desktop app sends a random installation ID, OS and version to a Cloudflare Worker on startup and every five minutes. Cloudflare processes network metadata such as IP addresses. The private dashboard counts hashed installation IDs (online within ten minutes), not people. Disabling clears the local ID and stops future reports; previously submitted records remain. No quota, chat or account data is sent.

## What's new in v1.1.1

Fixed the missing statistics label on first open and after switching languages. In v1.1.1, reporting defaults to off. Update checks and downloads now support system proxy settings. If your previous version cannot connect, download the installer below and install it manually once.

### Also included from v1.1.0

Refreshed orb and capsule with theme colors and a task summary. Details now show quota bars and collapsible completed tasks. Optional device statistics are off by default.


Double-click the orb to expand the capsule, then double-click the capsule for details. Check for updates in Settings and choose whether to install.

[Windows x64 · EXE](https://github.com/nf2huochao/Codex-QuotaOrb/releases/download/v1.1.1/Codex._1.1.1_x64-setup.exe) · [Apple Silicon · DMG (test build)](https://github.com/nf2huochao/Codex-QuotaOrb/releases/download/v1.1.1/Codex._1.1.1_aarch64.dmg) · [Changelog](CHANGELOG.md)

## Why QuotaOrb

Codex exposes useful state while you work, but it is easy to lose the quota, reset timing, or task status behind another window. QuotaOrb turns that state into a calm, glanceable companion:

- **Local-first:** reads the Codex state available on the host; prompts, session bodies, passwords, and files are not uploaded.
- **One snapshot, several surfaces:** the floating orb, capsule, desktop details page, and mobile web page share the same task, quota, and Token snapshot.
- **Designed for the phone:** pair once from the desktop, open the LAN address on a phone, and keep the dashboard available while you move away from the Windows screen.

## Screenshots

These screenshots use sample data from the current source tree. **The new desktop layout is not in the v1.1.1 installers.** The mobile LAN view keeps its existing layout.

### Desktop details

<p align="center"><img src="docs/images/en/desktop-details.png" alt="Codex QuotaOrb desktop details page" width="620"></p>

Compare five-hour and weekly balances, then check pending tasks before running and completed ones. Click a task to read its full text. Times such as “18 min. ago” refer to the last activity, not the total runtime. Completed tasks and the reset forecast can be collapsed.

### Mobile LAN view

<p align="center"><img src="docs/images/en/mobile-lan-preview.png" alt="Codex QuotaOrb mobile LAN view" width="320"></p>

The mobile page is a responsive browser view of the same host snapshot. It needs no mobile installation: keep QuotaOrb running on Windows or macOS, pair once, then revisit the saved LAN address from the same Wi‑Fi.

### Floating views

<p align="center"><img src="docs/images/en/desktop-orb.png" alt="Desktop floating orb" width="116"> <img src="docs/images/en/desktop-capsule.png" alt="Desktop capsule" width="524"></p>

Double-click the orb to open the capsule, then the capsule for details. Double-click the details heading to return to the orb.

### Settings

<p align="center"><img src="docs/images/en/settings.png" alt="Codex QuotaOrb settings page" width="620"></p>

The settings page keeps theme, startup, always-on-top, device statistics, diagnostics, update, repository, and contact controls together.

## Previous releases

[Session filtering in v1.0.6 and diagnostics in v1.0.5](CHANGELOG.md)

## What's new in v1.0.4

- More reliable task discovery and status updates, including session files whose modification time does not change and records written in parts.
- Quota refreshes no longer roll back newer task states; silent tasks are marked as unconfirmed rather than assumed complete.
- Better Pro quota compatibility, clearer service errors, and automatic rediscovery of Codex after an upgrade.
- Improved phone re-pairing and refresh feedback, English mobile layout, and pairing security.
- App updates now show the new version and ask before installing. See [the changelog](CHANGELOG.md) for details.

## What's new in v1.0.3

- Added automatic and user-selected Codex executable paths, with Windows preference for the current npm installation.
- Quota data remains usable when the Codex usage endpoint times out; usage values are retained and retried.
- Improved diagnostics distinguish timeout, network, login, and protocol failures.
- Added Apple Silicon macOS `.app` and `.dmg` test packages that share the quota, forecast, pairing, and mobile web experience.
- Published a signed Windows installer together with `latest.json` and the `.sig` updater signature; **Check for updates** now uses the GitHub release manifest.
- The macOS test package is unsigned and not notarized yet, so macOS may require allowing it in **System Settings → Privacy & Security**.

## What's new in v1.0.2

- Replaced the trend strip with one smooth static curve; the final light point and other point effects are removed.
- Centered the seven date labels in their daily time ranges and switched them to a normal, readable UI font on desktop and mobile.
- Kept the 168-hour hover columns and date/quota details while leaving future hours unpainted.
- Refreshed the README with real English desktop and mobile screenshots.

## Features

### Quota at a glance

- Weekly remaining percentage and reset date.
- Plus users get a separate five-hour quota and reset time; higher plans keep their existing quota presentation.
- The capsule keeps the labels short: weekly remaining and five-hour quota.
- Dated daily Token usage stays visible and is not mixed with quota calculations.

### Reset-cycle trend

The recent trend starts from the detected weekly reset boundary and keeps a complete seven-day timeline (168 hourly positions). It is persisted locally, so closing and reopening the app does not erase the current cycle.

- One smooth curve shows the observed quota path.
- Future hours are left blank until their time arrives; carried-forward values continue the path only through the latest observed hour.
- The first point of a cycle is normalized to 100%; missing early hours inherit that starting value.
- Hover any hourly column to see its date, hour, quota, and whether it was sampled or carried forward.
- A separate **View previous cycle** control shows the saved previous cycle when data exists; otherwise it reports **No data**.

### Codex reset forecast

The details page and mobile web page include a compact forecast sourced from [codex.lunarwerx.com](https://codex.lunarwerx.com/):

- reset probability in the next 24 hours;
- elapsed time since the last reset;
- reset count in the last 30 days;
- average waiting time;
- latest reset time;
- source link and a **View evidence** button.

The panel shows its data-update time and marks stale data clearly. It is a public-data aid, not a guarantee of Codex behavior.

### Tasks and pairing

- Task status is shown as running, needs action, completed/ready for review, or no active tasks.
- Original task text is kept; only status labels and interface explanations are translated.
- Pairing settings provide a four-digit code, LAN address, copy-code action, connection retest, and reset pairing action.
- Desktop and mobile views use the same task snapshot and status counts.

### Themes and behavior

The settings page provides four restrained themes with nested panel colors:

- Pine Sage
- Misty Slate Blue
- Dusty Plum
- Night Graphite

It also includes bilingual switching, start with Windows, always on top, and check for updates. When quota or task data changes, the status point uses a low-frequency breathing hint rather than a distracting animation. Page transitions, buttons, and loading feedback stay short and localized; reduced-motion preferences are respected.

### Updates

The **Update data** action reports updating, success, or temporary failure so a refresh never feels ambiguous. The tray menu also includes **Check for updates**.

Windows and Apple Silicon macOS releases are built by GitHub Actions. Windows publishes an installer with a separate updater signature; macOS publishes `.app` / `.dmg` and updater artifacts. The macOS test build is not notarized by Apple, so macOS may require allowing it in System Settings.

## Installation

1. Download the Windows x64 installer or the Apple Silicon macOS `.dmg` from [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases).
2. On Windows run the `.exe`; on macOS open the `.dmg` and move the app to Applications. For the unsigned test package, allow it in **System Settings → Privacy & Security** if prompted.
3. Start Codex, then start Codex QuotaOrb.
4. Open **Pair** in the details page, scan or copy the LAN address, and enter the four-digit code on a phone connected to the same Wi‑Fi.

The current stable release is [v1.1.1](https://github.com/nf2huochao/Codex-QuotaOrb/releases/tag/v1.1.1). Older releases remain available and are not overwritten.

## How it works

QuotaOrb keeps one in-memory `SnapshotStore` for the floating surfaces and the details page. The local session watcher and Codex app-server channel supply task, quota, and usage state; lifecycle hooks can add prompt, permission, stop, and session-end signals when the host exposes them. The LAN server serves the same snapshot to paired devices and does not become a cloud relay.

The trend store is local to the host. A reset-derived cycle key starts a new seven-day record; each successful sample is saved with its hour and source. Future slots remain blank until their time arrives, while unsampled past slots carry forward the last known value.

## Privacy and boundaries

- Reads local Codex state by default; does not collect or upload prompts, command content, credentials, session bodies, or file contents.
- The app checks GitHub once on each launch; each new version is prompted once, and installation requires confirmation.
- The mobile page is LAN-only and requires the desktop host to remain online; there is no built-in public tunnel or cloud account sync.
- When Codex provides an actionable approval request, you can approve or decline it in the desktop panel. Otherwise, respond in Codex. QuotaOrb never auto-approves.
- The reset forecast is based on public LunarWerx data and may become stale or unavailable.
- Updater private keys belong only in GitHub Actions Secrets and must never be committed.

## Platform support

| Surface | Support |
| --- | --- |
| Windows desktop | Windows 10/11 x64 |
| macOS desktop | Apple Silicon (aarch64), test package |
| Mobile browser | Modern iPhone, Android, tablet, and Kindle browsers on the same Wi‑Fi |
| Linux native HUD | Not included |
| Public remote access | Not included |

## Development

Requirements: Node.js and Rust. Windows local builds additionally need Windows C++ build tools; macOS local builds require Xcode Command Line Tools.

```powershell
npm.cmd install
npm.cmd test
npm.cmd run build
npm.cmd run tauri dev
```

Build a Windows installer locally:

```powershell
npm.cmd run tauri build
```

Release signing and updater secrets are documented in [`docs/release-signing.md`](docs/release-signing.md).

## License

Codex QuotaOrb is released under the [MIT License](LICENSE). Third-party dependencies remain under their own licenses.

## Links

- [GitHub repository](https://github.com/nf2huochao/Codex-QuotaOrb)
- [GitHub Releases](https://github.com/nf2huochao/Codex-QuotaOrb/releases)
- [Codex reset forecast source](https://codex.lunarwerx.com/)
- Contact: [huochao1210@gmail.com](mailto:huochao1210@gmail.com)

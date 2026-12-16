import './styles.css'
import './surfaces.css'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { diffSnapshot, normalizeSnapshot, Snapshot } from './domain'
import { mountDetailsPanel, MountedDetailsView } from './components/DetailsPanel'
import { mountFloatingBall, mountFloatingIsland, MountedView } from './components/FloatingIsland'
import { mountSettingsPanel, MountedSettingsView } from './components/SettingsPanel'
import { fetchResetForecast, ResetForecast, RESET_FORECAST_SOURCE_URL } from './resetForecast'
import { getLanguage, LANGUAGE_EVENT, t } from './i18n'
import { applyStoredTheme, setTheme } from './theme'

const app = document.querySelector<HTMLMainElement>('#app')
if (!app) throw new Error('app root is missing')
applyStoredTheme()

const designPreview = new URLSearchParams(window.location.search).has('design-preview')
const previewNow = Math.floor(Date.now() / 1000)
const previewHistory = Array.from({ length: 168 }, (_, index) => ({
  at: previewNow - (167 - index) * 3600,
  quotaRemainingPercent: Math.max(22, 81 - Math.floor(index / 24) * 3),
}))
const fallback: Snapshot = designPreview
  ? { status: 'fresh', fetchedAt: previewNow, quotaRemainingPercent: 81, fiveHourRemainingPercent: 67, quotaResetsAt: previewNow + 3 * 3600, fiveHourResetsAt: previewNow + 2 * 3600, plan: 'Plus', resetCredits: 0, todayTokens: 54030000, tasks: [], taskCounts: { none: 0, needsAction: 0, running: 0, completed: 0 }, activeTaskCount: 0, history: previewHistory, historyCycleKey: previewNow + 3 * 3600, previousHistory: [], schemaVersion: '1.0' }
  : { status: 'stale', tasks: [], taskCounts: { none: 0, needsAction: 0, running: 0, completed: 0 }, activeTaskCount: 0, history: [], previousHistory: [], schemaVersion: '1.0', error: '等待连接 Codex app-server' }
let snapshot = fallback
type ViewState = 'ball' | 'summary' | 'details' | 'settings'
const compactDemo = designPreview && new URLSearchParams(location.search).has('compact')
let viewState: ViewState = compactDemo ? 'details' : 'ball'
if (compactDemo) {
  document.body.style.background = '#efe8f6'
  setTheme('dusty-plum', false)
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const cycle = start.getTime() / 1000 + 5 * 86400
  snapshot = { ...fallback, source: 'app-server-event', fiveHourRemainingPercent: 85,
    quotaRemainingPercent: 61, resetCredits: 2, todayTokens: 260000000,
    quotaResetsAt: cycle, historyCycleKey: cycle,
    history: Array.from({length: 55}, (_, i) => ({at: cycle - (168 - i) * 3600, quotaRemainingPercent: 100 - Math.round(i * 39 / 54)})),
    tasks: ['首页改版','订单同步','报表优化','更新文档','修复搜索'].map((title, i) => ({
      id: String(i), title, acknowledged: false, updatedAt: previewNow - [0,18,6,23,41][i] * 60,
      activity: ['确认新版首页布局','同步订单数据至后台','优化报表查询速度','更新安装指南','验证搜索筛选条件'][i],
      status: i === 0 ? 'needs_action' : i < 3 ? 'running' : 'completed',
      approvalRequestId: i === 0 ? 'preview' : undefined,
      waitingReason: i === 0 ? '等待批准或回复' : undefined,
    })),
  }
}
let previewPresence = true
let refreshing = false
let pairingInfo: { address: string; code: string } | undefined
let retryTimer: number | undefined
let retryDelay = 1500
let renderedViewState: ViewState | undefined
let resizeTarget = ''
let pairingSettingsOpen = false
let ballView: MountedView | undefined
let islandView: MountedView | undefined
let detailsView: MountedDetailsView | undefined
let settingsView: MountedSettingsView | undefined
let resetForecast: ResetForecast = { status: 'loading', sourceUrl: RESET_FORECAST_SOURCE_URL }
let snapshotQueue: Snapshot | undefined
let snapshotQueueTimer: number | undefined
let lastChangedAt = snapshot.changedAt ?? 0
const REFRESH_TIMEOUT_MS = 35_000
const ALWAYS_ON_TOP_STORAGE_KEY = 'codex-always-on-top'
const UPDATE_PROMPTED_VERSION_STORAGE_KEY = 'codex-update-prompted-version'

app.innerHTML = '<div class="app-frame"><div id="ball-root"></div><div id="island-root" hidden></div><div id="details-root" hidden></div><div id="settings-root" hidden></div></div>'
const ballRoot = document.querySelector<HTMLElement>('#ball-root')!
const islandRoot = document.querySelector<HTMLElement>('#island-root')!
const detailsRoot = document.querySelector<HTMLElement>('#details-root')!
const settingsRoot = document.querySelector<HTMLElement>('#settings-root')!

function resizeWindow(width: number, height: number, expanded: boolean) {
  if (designPreview) return
  const target = `${width}x${height}x${expanded}`
  if (target === resizeTarget) return
  resizeTarget = target
  void invoke('set_window_expanded', { expanded, width, height }).catch(() => {
    if (resizeTarget === target) resizeTarget = ''
  })
}

function activeView(): MountedView | undefined {
  return viewState === 'ball' ? ballView : viewState === 'summary' ? islandView : viewState === 'details' ? detailsView : settingsView
}

function updateMountedSnapshot() {
  activeView()?.update(snapshot)
  if (viewState === 'details') scheduleDetailsResize()
}

function scheduleDetailsResize() {
  if (viewState !== 'details') return
  window.requestAnimationFrame(() => {
    const panel = detailsRoot.querySelector<HTMLElement>('.details-panel')
    if (panel) {
      // Measure after the task list has rendered so the footer remains below it.
      const desiredHeight = Math.ceil(panel.scrollHeight + 32)
      const screenHeight = window.screen?.availHeight ?? 0
      const screenLimit = screenHeight > 0 ? Math.max(360, screenHeight - 24) : desiredHeight
      resizeWindow(644, Math.min(desiredHeight, screenLimit), true)
    }
  })
}

function scheduleSettingsResize() {
  if (viewState !== 'settings') return
  window.requestAnimationFrame(() => {
    const panel = settingsRoot.querySelector<HTMLElement>('.settings-panel')
    if (panel) resizeWindow(644, Math.min(Math.ceil(panel.scrollHeight + 32), 900), true)
  })
}

async function getAutostartSetting() {
  if (designPreview) return false
  return invoke<boolean>('get_autostart')
}

async function setAutostartSetting(enabled: boolean) {
  if (designPreview) return
  try { await invoke('set_autostart', { enabled }) } catch (error) {
    window.alert(`${t('autostartFailed')}：${error instanceof Error ? error.message : String(error)}`)
    throw error
  }
}

async function getAlwaysOnTopSetting() {
  if (designPreview) return true
  const saved = window.localStorage.getItem(ALWAYS_ON_TOP_STORAGE_KEY)
  if (saved !== null) return saved === 'true'
  return invoke<boolean>('get_always_on_top')
}

async function setAlwaysOnTopSetting(enabled: boolean) {
  if (designPreview) return
  try { await invoke('set_always_on_top', { enabled }) } catch (error) {
    window.alert(`${t('alwaysOnTop')}：${error instanceof Error ? error.message : String(error)}`)
    throw error
  }
  window.localStorage.setItem(ALWAYS_ON_TOP_STORAGE_KEY, String(enabled))
}

async function getCodexBinaryPathSetting() {
  if (designPreview) return null
  return invoke<string | null>('get_codex_binary_path')
}

async function setCodexBinaryPathSetting(path: string) {
  if (designPreview) return path
  return invoke<string>('set_codex_binary_path', { path })
}

async function clearCodexBinaryPathSetting() {
  if (designPreview) return
  await invoke('clear_codex_binary_path')
}

function restoreAlwaysOnTopSetting() {
  if (designPreview) return
  const saved = window.localStorage.getItem(ALWAYS_ON_TOP_STORAGE_KEY)
  if (saved !== null) void invoke('set_always_on_top', { enabled: saved === 'true' }).catch(() => undefined)
}

let checkingUpdates = false
async function runUpdateCheck(manual = true) {
  if (checkingUpdates) return
  checkingUpdates = true
  let installing = false
  try {
    const result = await invoke<{ message: string; available: boolean; latest_version: string | null }>('check_for_updates')
    const english = getLanguage() === 'en-US'
    if (!result.available) {
      if (manual) window.alert(english ? 'You are up to date.' : result.message)
      return
    }
    if (!manual && window.localStorage.getItem(UPDATE_PROMPTED_VERSION_STORAGE_KEY) === result.latest_version) return
    if (result.latest_version) window.localStorage.setItem(UPDATE_PROMPTED_VERSION_STORAGE_KEY, result.latest_version)
    const confirmed = window.confirm(english
      ? `Version ${result.latest_version} is available. Download and install now? The app will restart.`
      : `发现新版本 ${result.latest_version}，现在下载并安装吗？安装完成后悬浮窗会重启。`)
    if (!confirmed) return
    installing = true
    await invoke('install_update', { expectedVersion: result.latest_version })
    await invoke('relaunch_app')
  } catch (error) {
    if (manual || installing) {
      const message = error instanceof Error ? error.message : String(error)
      window.alert(`${t('updateCheckFailed')}：${message}`)
    }
  } finally {
    checkingUpdates = false
  }
}

function renderView() {
  const entering = renderedViewState !== viewState
  app.dataset.transition = entering ? 'enter' : 'update'
  app.dataset.view = viewState
  if (viewState === 'details') {
    ballRoot.hidden = true
    islandRoot.hidden = true
    detailsRoot.hidden = false
    settingsRoot.hidden = true
    if (!detailsView) {
        detailsView = mountDetailsPanel(detailsRoot, () => refresh(true), acknowledge, () => { viewState = 'summary'; renderView() }, pairingInfo, () => { viewState = 'ball'; renderView() }, pairingSettingsOpen, () => {
        pairingSettingsOpen = !pairingSettingsOpen
        detailsView?.setPairingSettingsOpen(pairingSettingsOpen)
        scheduleDetailsResize()
      }, () => {
        void invoke<typeof pairingInfo>('reset_pairing').then((next) => {
          pairingInfo = next
          detailsView?.setPairingInfo(next)
        }).catch(() => undefined)
      }, async (taskId, decision) => {
        if (compactDemo) return applySnapshot({ ...snapshot, tasks: snapshot.tasks.map(task =>
          task.id === taskId ? { ...task, status: decision === 'accept' ? 'running' : 'none', approvalRequestId: undefined } : task) })
        try {
          await invoke('respond_to_approval', { taskId, decision })
          await refresh()
        } catch (error) {
          applySnapshot({ ...snapshot, status: 'error', error: error instanceof Error ? error.message : '批准请求处理失败' })
        }
      }, async () => await refresh(), resetForecast, () => { viewState = 'settings'; renderView() })
    }
    detailsView.update(snapshot)
    detailsView.setResetForecast(resetForecast)
    detailsView.setRefreshing(refreshing)
    if (entering) scheduleDetailsResize()
  } else if (viewState === 'settings') {
    ballRoot.hidden = true
    islandRoot.hidden = true
    detailsRoot.hidden = true
    settingsRoot.hidden = false
    if (!settingsView) settingsView = mountSettingsPanel(settingsRoot, {
      onClose: () => { viewState = 'details'; renderView() },
      onCheckUpdates: runUpdateCheck,
      onGenerateDiagnosticReport: () => designPreview
        ? Promise.resolve({ text: 'Codex QuotaOrb diagnostic report\nDesign preview: no file saved.\n', saved_path: '' })
        : invoke<{ text: string; saved_path: string }>('generate_diagnostic_report'),
      onDiagnosticsChanged: scheduleSettingsResize,
      getAutostart: getAutostartSetting,
      setAutostart: setAutostartSetting,
      getPresence: async () => designPreview ? previewPresence : invoke<boolean>('get_presence'),
      setPresence: async enabled => {
        if (designPreview) previewPresence = enabled
        else await invoke('set_presence', { enabled })
      },
      getAlwaysOnTop: getAlwaysOnTopSetting,
      setAlwaysOnTop: setAlwaysOnTopSetting,
      getCodexBinaryPath: getCodexBinaryPathSetting,
      setCodexBinaryPath: setCodexBinaryPathSetting,
      clearCodexBinaryPath: clearCodexBinaryPathSetting,
    })
    settingsView.setLanguage(getLanguage())
    scheduleSettingsResize()
  } else if (viewState === 'summary') {
    ballRoot.hidden = true
    islandRoot.hidden = false
    detailsRoot.hidden = true
    settingsRoot.hidden = true
    if (!islandView) islandView = mountFloatingIsland(islandRoot, () => { viewState = 'details'; renderView() })
    islandView.update(snapshot)
    if (entering) resizeWindow(552, 120, false)
  } else {
    ballRoot.hidden = false
    islandRoot.hidden = true
    detailsRoot.hidden = true
    settingsRoot.hidden = true
    if (!ballView) ballView = mountFloatingBall(ballRoot, () => { viewState = 'summary'; renderView() })
    ballView.update(snapshot)
    if (entering) resizeWindow(116, 116, false)
  }
  renderedViewState = viewState
}

function applySnapshot(next: Snapshot) {
  if (next.changedAt !== undefined && next.changedAt < lastChangedAt) return
  const changes = diffSnapshot(snapshot, next)
  if (Object.keys(changes).length === 0) return
  snapshot = next
  if (next.changedAt !== undefined) lastChangedAt = Math.max(lastChangedAt, next.changedAt)
  updateMountedSnapshot()
}

function queueSnapshot(input: unknown) {
  const next = normalizeSnapshot(input)
  if (next.changedAt !== undefined && next.changedAt < lastChangedAt) return
  if (!snapshotQueue || (next.changedAt ?? 0) >= (snapshotQueue.changedAt ?? 0)) snapshotQueue = next
  if (snapshotQueueTimer !== undefined) return
  snapshotQueueTimer = window.setTimeout(() => {
    snapshotQueueTimer = undefined
    if (snapshotQueue) applySnapshot(snapshotQueue)
    snapshotQueue = undefined
  }, 150)
}

async function refresh(manual = false): Promise<boolean> {
  if (designPreview || refreshing) return false
  refreshing = true
  if (manual) activeView()?.setRefreshing(true)
  let timeoutId: number | undefined
  if (!pairingInfo) {
    try { pairingInfo = await invoke<typeof pairingInfo>('get_pairing_info') } catch { /* web preview */ }
    detailsView?.setPairingInfo(pairingInfo)
  }
  try {
    const refreshed = await Promise.race([
      invoke<unknown>('refresh_now'),
      new Promise<never>((_, reject) => { timeoutId = window.setTimeout(() => reject(new Error('refresh-timeout')), REFRESH_TIMEOUT_MS) }),
    ])
    applySnapshot(normalizeSnapshot(refreshed))
    retryDelay = 1500
    if (retryTimer !== undefined) { window.clearTimeout(retryTimer); retryTimer = undefined }
  } catch (error) {
    try { applySnapshot(normalizeSnapshot(await invoke<unknown>('get_snapshot'))) } catch { /* retain the last readable snapshot */ }
    const timedOut = error instanceof Error && error.message === 'refresh-timeout'
    applySnapshot({ ...snapshot, status: snapshot.fetchedAt ? 'stale' : 'error', error: timedOut ? '同步数据超时，请稍后重试' : '本次刷新失败，保留上次数据' })
    if (retryTimer === undefined && snapshot.status !== 'fresh') {
      retryTimer = window.setTimeout(() => { retryTimer = undefined; void refresh() }, retryDelay)
      retryDelay = Math.min(retryDelay * 2, 30_000)
    }
  }
  if (timeoutId !== undefined) window.clearTimeout(timeoutId)
  refreshing = false
  if (manual) activeView()?.setRefreshing(false)
  return snapshot.status === 'fresh'
}

async function acknowledge(taskId: string) {
  if (compactDemo) return applySnapshot({ ...snapshot, tasks: snapshot.tasks.filter(task => task.id !== taskId) })
  try {
    if (!await invoke<boolean>('acknowledge_task', { taskId })) throw new Error('not-completed')
    applySnapshot(normalizeSnapshot(await invoke('get_snapshot')))
  } catch {
    window.alert(getLanguage() === 'en-US' ? 'Could not mark this task as reviewed. Check its current status and try again.' : '未能标记已验收，请确认任务当前状态后重试。')
  }
}

window.addEventListener(LANGUAGE_EVENT, () => {
  const language = getLanguage()
  ballView?.setLanguage(language)
  islandView?.setLanguage(language)
  detailsView?.setLanguage(language)
  settingsView?.setLanguage(language)
  scheduleDetailsResize()
  scheduleSettingsResize()
})

async function refreshResetForecast() {
  resetForecast = await fetchResetForecast()
  detailsView?.setResetForecast(resetForecast)
  if (viewState === 'details') scheduleDetailsResize()
}

// A small test bridge uses the same coalesced path as Tauri events in design preview.
;(window as Window & { __codexTestApplySnapshot?: (value: unknown) => void }).__codexTestApplySnapshot = queueSnapshot

detailsRoot.addEventListener('toggle', scheduleDetailsResize, true)
renderView()
restoreAlwaysOnTopSetting()
void refreshResetForecast()
if (!designPreview) {
  void refresh()
  void listen<Snapshot>('snapshot-updated', (event) => queueSnapshot(event.payload))
  void listen('refresh-requested', () => { void refresh() })
  void listen<string>('autostart-error', (event) => {
    window.alert(`${t('autostartFailed')}：${event.payload}`)
  })
  void listen('update-check-requested', () => { void runUpdateCheck() })
  window.setTimeout(() => { void runUpdateCheck(false) }, 3_000)
  window.setInterval(refresh, 120_000)
  window.setInterval(() => { void refreshResetForecast() }, 300_000)
}

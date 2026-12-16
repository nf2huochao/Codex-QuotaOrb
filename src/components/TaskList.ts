import { TaskSummary } from '../domain'
import { Language, getLanguage, t } from '../i18n'

export type ApprovalDecision = 'accept' | 'decline'

export function statusLabel(status: TaskSummary['status'], language: Language) {
  return { none: t('taskStateUnknown', language), needs_action: language === 'zh-CN' ? '待处理' : 'Pending',
    running: language === 'zh-CN' ? '运行中' : 'Running', completed: language === 'zh-CN' ? '已完成' : 'Done' }[status]
}

export function updateActivityTimes(root: HTMLElement, language: Language) {
  const now = Date.now()
  root.querySelectorAll<HTMLTimeElement>('time[data-updated]').forEach(el => {
    const date = new Date(Number(el.dataset.updated) * 1000)
    const minutes = Math.floor((now - date.getTime()) / 60000)
    if (!Number.isFinite(minutes) || minutes < -1) return
    el.title = t('recentlyUpdated', language) + ' ' + date.toLocaleString(language)
    el.textContent = minutes >= 1440 ? date.toLocaleDateString(language) : minutes < 1 ? (language === 'zh-CN' ? '刚刚' : 'Just now')
      : new Intl.RelativeTimeFormat(language, { style: 'short' }).format(-minutes, 'minute')
  })
}

export function renderTaskList(root: HTMLElement, tasks: TaskSummary[], onAcknowledge: (taskId: string) => void, onApproval: (taskId: string, decision: ApprovalDecision) => void = () => {}, language: Language = getLanguage()): void {
  const visibleTasks = tasks.filter((task) => !(task.status === 'completed' && task.acknowledged))
  const expanded = root.querySelector<HTMLDetailsElement>('details')?.open ?? true
  const pending = visibleTasks.filter(task => task.status !== 'completed')
    .sort((a, b) => Number(b.status === 'needs_action') - Number(a.status === 'needs_action'))
  const dialog = root.parentElement?.querySelector<HTMLDialogElement>('.task-dialog')
  const showTask = (task: TaskSummary) => {
    if (!dialog) return
    dialog.dataset.task = task.id
    dialog.querySelector('h2')!.textContent = task.title
    dialog.querySelector('p')!.textContent = task.activity || label(task.status, language)
    dialog.querySelector('small')!.textContent = task.waitingReason || label(task.status, language)
    dialog.querySelector('button')!.textContent = language === 'zh-CN' ? '关闭' : 'Close'
    if (!dialog.open) dialog.showModal()
  }
  if (dialog?.open) {
    const task = visibleTasks.find(item => item.id === dialog.dataset.task)
    if (task) showTask(task)
    else dialog.close()
  }
  const done = visibleTasks.filter(task => task.status === 'completed')
  const row = (task: TaskSummary) => `
    <li data-status="${escapeHtml(task.status)}" class="task-row ${task.acknowledged ? 'task-acknowledged' : ''}">
      <strong class="row-status"><span class="status-dot"></span>${statusLabel(task.status, language)}</strong>
      <span class="task-copy" tabindex="0" role="button" aria-haspopup="dialog"><strong title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</strong>${task.activity ? `<small class="task-activity" title="${escapeHtml(task.activity)}">${t('currentActivity', language)}${language === 'zh-CN' ? '：' : ': '}${escapeHtml(task.activity)}</small>` : ''}${task.status !== 'needs_action' ? `<small>${label(task.status, language)}</small>` : ''}${task.status === 'needs_action' ? `<small class="task-reason">${escapeHtml(task.waitingReason ?? t(task.approvalRequestId ? 'waitingApproval' : 'continueInCodex', language))}</small>` : ''}</span>
      ${task.status === 'running' && task.updatedAt > 0 ? `<time data-updated="${Number(task.updatedAt)}"></time>` : ''}
      ${task.status === 'needs_action' ? `<span class="approval-actions"><button type="button" class="task-view" data-view="${escapeHtml(task.id)}" aria-haspopup="dialog">${language === 'zh-CN' ? '查看' : 'View'}</button>${task.approvalRequestId ? `<button data-approval-task="${escapeHtml(task.id)}" data-decision="accept" class="approval-button approval-accept" type="button">${t('approve', language)}</button><button data-approval-task="${escapeHtml(task.id)}" data-decision="decline" class="approval-button approval-decline" type="button">${t('decline', language)}</button>` : ''}</span>` : ''}
      ${task.status === 'completed' && !task.acknowledged ? `<button data-task-id="${escapeHtml(task.id)}" class="ack-button" type="button">${language === 'zh-CN' ? '标记已验收' : 'Mark reviewed'}</button>` : ''}
    </li>`
  root.innerHTML = visibleTasks.length ? pending.map(row).join('') +
    (done.length ? `<li class="review-group"><details ${expanded ? 'open' : ''}><summary>${statusLabel('completed', language)} ${done.length}</summary><ul>${done.map(row).join('')}</ul></details></li>` : '') : `<li class="empty-task">${t('noTaskRecords', language)}</li>`
  const ordered = [...pending, ...done]
  root.querySelectorAll<HTMLElement>('.task-copy').forEach((copy, i) => {
    copy.addEventListener('click', () => showTask(ordered[i]))
    copy.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        showTask(ordered[i])
      }
    })
  })
  root.querySelectorAll<HTMLButtonElement>('.task-view').forEach(button => {
    button.addEventListener('click', () => {
      const task = pending.find(item => item.id === button.dataset.view)
      if (task) showTask(task)
    })
  })
  root.querySelectorAll<HTMLButtonElement>('[data-task-id]').forEach((button) => button.addEventListener('click', () => onAcknowledge(button.dataset.taskId!)))
  root.querySelectorAll<HTMLButtonElement>('[data-approval-task]').forEach((button) => button.addEventListener('click', () => onApproval(button.dataset.approvalTask!, button.dataset.decision as ApprovalDecision)))
}

function label(status: TaskSummary['status'], language: Language) { return { none: t('taskStateUnknown', language), needs_action: t('needsApproval', language), running: t('runningFull', language), completed: t('completedFull', language) }[status] }
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!)) }

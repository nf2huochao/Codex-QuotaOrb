import { test, expect } from '@playwright/test'

test('design preview updates mounted views without replacing the surface', async ({ page }) => {
  await page.goto('/?design-preview=1')
  await expect(page.locator('.floating-ball')).toBeVisible()

  await page.evaluate(() => {
    const apply = (window as Window & { __codexTestApplySnapshot?: (value: unknown) => void }).__codexTestApplySnapshot!
    const snapshot = { status: 'fresh', changed_at: 10, source: 'metrics-poll', quota_remaining_percent: 22, today_tokens: 100, active_task_count: 0, tasks: [], schema_version: '1.0' }
    ;(window as Window & { __ballNode?: Element }).__ballNode = document.querySelector('.floating-ball')!
    for (let index = 0; index < 20; index += 1) apply(snapshot)
  })
  await page.waitForTimeout(220)
  expect(await page.evaluate(() => document.querySelector('.floating-ball') === (window as Window & { __ballNode?: Element }).__ballNode)).toBe(true)

  await page.evaluate(() => {
    const apply = (window as Window & { __codexTestApplySnapshot?: (value: unknown) => void }).__codexTestApplySnapshot!
    apply({ status: 'fresh', changed_at: 11, source: 'metrics-poll', quota_remaining_percent: 23, today_tokens: 101, active_task_count: 0, tasks: [], schema_version: '1.0' })
  })
  await page.waitForTimeout(220)
  await expect(page.locator('.floating-ball')).toContainText('23%')
})

test('English desktop controls stay on one line with full quotas and a long approval', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('codex-language', 'en-US'))
  await page.goto('/?design-preview=1&compact')
  await page.evaluate(() => {
    const apply = (window as Window & { __codexTestApplySnapshot?: (value: unknown) => void }).__codexTestApplySnapshot!
    apply({status:'fresh', plan:'pro', five_hour_remaining_percent:100, quota_remaining_percent:100,
      five_hour_resets_at:1797423600, quota_resets_at:1797800000,
      tasks:[{id:'test', status:'needs_action', title:'Review the updated home page before going live',
        activity:'Verify the desktop dashboard and settings', approval_request_id:'pending', acknowledged:false}]})
  })
  await expect(page.locator('.primary-value')).toHaveText('100%')
  const check = async (selector: string) => {
    expect(await page.locator(selector).evaluateAll(nodes => nodes.filter(node => {
      if (!(node instanceof HTMLElement) || !node.offsetWidth) return false
      const range = document.createRange()
      range.selectNodeContents(node)
      return node.scrollWidth > node.clientWidth + 1 || new Set(Array.from(range.getClientRects(), r => Math.round(r.top))).size > 1
    }).map(node => node.textContent))).toEqual([])
  }
  for (const width of [644, 520]) {
    await page.setViewportSize({width,height:760})
    await check('.details-actions button,.quota-metrics strong,.quota-metrics small,.task-header-label,.task-header .task-count,.approval-actions button,.detail-grid small')
    const row = page.locator('.task-row')
    await expect(row.locator('.approval-actions')).toBeVisible()
    expect(await row.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    await page.locator('.task-view').click()
    await expect(page.getByRole('dialog')).toContainText('before going live')
    await page.keyboard.press('Escape')
    await page.locator('.settings-button').click()
    await check('.settings-header button,.settings-section-title strong,.settings-section-title small,.settings-switch b,.presence-hint,.settings-path-actions button')
    await page.getByRole('button',{name:'Back',exact:true}).click()
  }
})

test('single click does not advance; double click cycles the three views', async ({ page }) => {
  await page.goto('/?design-preview=1')
  await expect(page.locator('.floating-ball')).toBeVisible()
  await expect(page.locator('#island-root')).toBeHidden()
  await expect(page.locator('#details-root')).toBeHidden()
  await page.locator('.floating-ball').click()
  await expect(page.locator('#app')).toHaveAttribute('data-view', 'ball')
  await page.locator('.floating-ball').dispatchEvent('dblclick')
  await expect(page.locator('#app')).toHaveAttribute('data-view', 'summary')
  await expect(page.locator('#ball-root')).toBeHidden()
  await expect(page.locator('.island-shell')).toBeVisible()
  await expect(page.locator('#details-root')).toBeHidden()
  await page.locator('.island-shell').dispatchEvent('dblclick')
  await expect(page.locator('#app')).toHaveAttribute('data-view', 'details')
  await expect(page.locator('#ball-root')).toBeHidden()
  await expect(page.locator('#island-root')).toBeHidden()
  await expect(page.locator('.details-panel')).toBeVisible()
  await page.locator('.details-drag-region h1').dblclick()
  await expect(page.locator('#app')).toHaveAttribute('data-view', 'ball')
  await expect(page.locator('.floating-ball')).toBeVisible()
  await expect(page.locator('#island-root')).toBeHidden()
  await expect(page.locator('#details-root')).toBeHidden()
})

test('settings can generate and preview a diagnostic report without uploading it', async ({ page }) => {
  await page.goto('/?design-preview=1')
  await page.locator('.floating-ball').dispatchEvent('dblclick')
  await page.locator('.island-shell').dispatchEvent('dblclick')
  await page.locator('.details-panel .settings-button').click()
  await expect(page.locator('.diagnostics-preview')).toBeHidden()
  await page.locator('.diagnostics-generate').click()
  await expect(page.locator('.diagnostics-preview')).toBeVisible()
  await expect(page.locator('.diagnostics-preview')).toHaveValue(/Codex QuotaOrb diagnostic report/)
  await expect(page.locator('.diagnostics-status')).toContainText('未保存文件')
})

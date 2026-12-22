import { expect, test } from '@playwright/test'
import { seedOnboarded } from './helpers'

const MOD = process.platform === 'darwin' ? 'Meta' : 'Control'

test.describe('onboarding page', () => {
  test('first visit welcomes the user and saves basic details', async ({ page }) => {
    await page.goto('/')
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { name: 'Welcome to DeluluTab' })).toBeVisible()

    await page.getByLabel('Your name').fill('Gautam')
    await expect(dialog.getByText(/Gautam\s*$/).first()).toBeVisible()
    await dialog.getByRole('radio', { name: 'Light', exact: true }).click()
    await dialog.getByRole('radio', { name: 'Gradient', exact: true }).click()
    await dialog.getByRole('radio', { name: 'Detailed', exact: true }).click()
    await dialog.getByRole('button', { name: /Start my new tab/ }).click()

    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('region', { name: 'Clock and greeting' })).toContainText('Gautam')
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const s = JSON.parse(localStorage.getItem('delulutab:store') || '{}').state?.settings
          return s ? [s.userName, s.theme, s.backgroundSource, s.layoutMode, s.onboarded].join('|') : ''
        }),
      )
      .toBe('Gautam|light|gradient|detailed|true')

    await page.reload()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('region', { name: 'Clock and greeting' })).toContainText('Gautam')
  })

  test('skip closes it, keeps defaults and remembers the visit', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.getByRole('button', { name: 'Skip for now' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const s = JSON.parse(localStorage.getItem('delulutab:store') || '{}').state?.settings
          return s ? { onboarded: s.onboarded, userName: s.userName } : null
        }),
      )
      .toEqual({ onboarded: true, userName: 'Cat' })
    await page.reload()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('fits a short, narrow phone screen with its main action reachable', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Welcome to DeluluTab' })).toBeVisible()
    const start = page.getByRole('button', { name: /Start my new tab/ })
    await expect(start).toBeVisible()
    const box = (await start.boundingBox())!
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.y + box.height).toBeLessThanOrEqual(568)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    // The welcome hero stays fully visible at the top; the form scrolls inside the card.
    await expect(page.getByRole('heading', { name: 'Welcome to DeluluTab' })).toBeInViewport()
    const scrollTop = await page.evaluate(() => document.querySelector('[role="dialog"] .overflow-y-auto')?.scrollTop)
    expect(scrollTop).toBe(0)
    await page.getByLabel('Your name').fill('Gautam')
    await expect(page.getByLabel('Your name')).toHaveValue('Gautam')
  })
})

test.describe('bottom dock', () => {
  test('stays in one rail, hugs the edge and hides behind dialogs', async ({ page }) => {
    await seedOnboarded(page, { settings: { layoutMode: 'detailed' } })
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Clock and greeting' })).toBeVisible()

    const footer = page.locator('footer[aria-label="Page controls"]')
    await expect(footer).toBeVisible()

    const measure = () =>
      footer.evaluate((el) => {
        const rect = (selector: string) => {
          const node = el.querySelector(selector)!
          const r = node.getBoundingClientRect()
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
        }
        return {
          credit: rect('a[href="https://gautamvhavle.xyz/"]'),
          mode: rect('[aria-label="Layout mode"]'),
          mini: rect('button[aria-label="Open mini apps"]'),
          vw: window.innerWidth,
          vh: window.innerHeight,
        }
      })

    const layout = await measure()
    for (const box of [layout.credit, layout.mode, layout.mini]) {
      expect(box.left).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(layout.vw + 1)
      expect(box.bottom).toBeLessThanOrEqual(layout.vh + 1)
    }
    expect(layout.credit.right <= layout.mode.left || layout.credit.bottom <= layout.mode.top).toBe(true)
    expect(layout.mode.right <= layout.mini.left || layout.mode.bottom <= layout.mini.top).toBe(true)
    expect(layout.vh - layout.mode.bottom).toBeLessThanOrEqual(32)

    // No horizontal overflow with the fixed dock.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)

    // Shrinking and growing the viewport (as the browser footer shows/hides) keeps the dock on the edge.
    for (const height of [640, 900]) {
      await page.setViewportSize({ width: 1280, height })
      await page.waitForTimeout(120)
      const box = await footer.boundingBox()
      expect(box).not.toBeNull()
      expect(height - (box!.y + box!.height)).toBeLessThanOrEqual(32)
      expect(box!.y + box!.height).toBeLessThanOrEqual(height + 1)
    }

    // Hides behind dialogs and returns afterwards.
    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(footer).toBeHidden()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(footer).toBeVisible()

    // On phones the credit hides and the remaining controls stay apart.
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(footer.locator('a')).toBeHidden()
    const mobile = await measure()
    expect(mobile.mode.right <= mobile.mini.left || mobile.mode.bottom <= mobile.mini.top).toBe(true)
    expect(mobile.mini.right).toBeLessThanOrEqual(mobile.vw + 1)
  })
})

test.describe('command palette and shortcuts', () => {
  test('palette opens settings by name and the ? sheet lists keys', async ({ page }) => {
    await seedOnboarded(page)
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Clock and greeting' })).toBeVisible()

    await page.keyboard.press(`${MOD}+KeyK`)
    const input = page.getByRole('combobox', { name: 'Search commands' })
    await expect(input).toBeVisible()
    await input.fill('appearance')
    await expect(page.getByRole('option').first()).toContainText('Appearance & layout')
    await page.keyboard.press('Enter')

    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('#settings-panel h2')).toHaveText('Appearance & layout')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)

    await page.locator('body').click({ position: { x: 20, y: 20 } })
    await page.keyboard.type('?')
    await expect(page.getByRole('dialog').getByRole('heading', { name: 'Keyboard shortcuts' })).toBeVisible()
    await expect(page.getByText('Open the command palette')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})

test.describe('layout editing', () => {
  test('adds, removes, nudges and resets widgets with saved positions', async ({ page }) => {
    await seedOnboarded(page, { settings: { layoutMode: 'detailed' } })
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Clock and greeting' })).toBeVisible()

    await page.getByRole('button', { name: 'Customize layout' }).click()
    await expect(page.getByText('Editing layout')).toBeVisible()
    // Resize handles must be visible in edit mode (the grid library defaults them to opacity 0).
    await expect.poll(async () => Number(await page.locator('.widget-grid.is-editing .react-resizable-handle').first().evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.5)

    await expect(page.getByRole('region', { name: 'Notes' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Add Notes' }).click()
    await expect(page.getByRole('region', { name: 'Notes' })).toBeVisible()

    await page.getByRole('button', { name: 'Remove News' }).click()
    await expect(page.getByRole('region', { name: 'News' })).toHaveCount(0)

    const handle = page.getByRole('button', { name: 'Move Clock and greeting with the arrow keys' })
    await handle.focus()
    await page.keyboard.press('ArrowRight')
    await expect.poll(async () =>
      page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem('delulutab:store') || '{}')
        return saved.state?.widgetLayouts?.detailed?.lg?.find((item: { i: string }) => item.i === 'clock')?.x ?? null
      }),
    ).toBeGreaterThan(0)

    await page.getByRole('button', { name: 'Done' }).click()
    await expect(page.getByText('Editing layout')).toHaveCount(0)
    await page.waitForTimeout(900)
    await page.reload()
    await expect(page.getByRole('region', { name: 'Notes' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'News' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Customize layout' }).click()
    await page.getByRole('button', { name: 'Reset' }).click()
    await expect.poll(async () =>
      page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem('delulutab:store') || '{}')
        return saved.state?.widgetLayouts?.detailed?.lg?.find((item: { i: string }) => item.i === 'clock')?.x ?? 0
      }),
      { timeout: 5000 },
    ).toBe(0)
  })
})

test.describe('news and search history', () => {
  test('news is on by default and can be toggled off in settings', async ({ page }) => {
    await seedOnboarded(page, { settings: { layoutMode: 'detailed' } })
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'News' })).toBeVisible({ timeout: 15_000 })

    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    await page.getByRole('tab', { name: 'Widgets', exact: true }).click()
    const toggle = page.getByRole('switch', { name: 'News', exact: true })
    await expect(toggle).toHaveAttribute('aria-checked', 'true')
    await toggle.click()
    await page.getByRole('button', { name: 'Close', exact: true }).click()
    await expect(page.getByRole('region', { name: 'News' })).toHaveCount(0)
  })

  test('news rail starts compact and shows every story on demand', async ({ page }) => {
    await seedOnboarded(page, { settings: { layoutMode: 'detailed' } })
    const feeds = /^https:\/\/(www\.)?(theverge\.com|feeds\.arstechnica\.com|feeds\.bbci\.co\.uk|www\.theguardian\.com|www\.technologyreview\.com|www\.nasa\.gov)\//
    await page.route(feeds, (route) => {
      const url = route.request().url()
      const items = Array.from({ length: 12 }, (_, i) => `<item><title>Story ${i} for ${encodeURIComponent(url)}</title><link>https://example.com/story/${encodeURIComponent(url)}/${i}</link><description>Summary ${i}</description></item>`).join('')
      return route.fulfill({
        contentType: 'application/xml',
        headers: { 'access-control-allow-origin': '*' },
        body: `<rss><channel>${items}</channel></rss>`,
      })
    })
    await page.goto('/')
    const news = page.getByRole('region', { name: 'News' })
    await expect(news).toBeVisible()
    const links = news.locator('a[href^="https://example.com/story/"]')
    await expect(links).toHaveCount(12)
    const more = news.getByRole('button', { name: /Show \d+ more stor/ })
    await expect(more).toBeVisible()
    await more.click()
    await expect.poll(() => links.count()).toBeGreaterThan(12)
    await news.getByRole('button', { name: 'Show fewer stories' }).click()
    await expect(links).toHaveCount(12)
  })

  test('recent searches stay local and can be cleared', async ({ page }) => {
    await seedOnboarded(page)
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Clock and greeting' })).toBeVisible()
    await page.route((url) => url.hostname !== 'localhost', (route) =>
      route.request().isNavigationRequest() ? route.fulfill({ contentType: 'text/html', body: 'ok' }) : route.abort(),
    )
    const input = page.locator('input[name="q"]')
    await input.fill('delulu tab')
    await input.press('Enter')
    await page.waitForTimeout(300)
    await page.goto('/')
    const again = page.locator('input[name="q"]')
    // Auto-focus on a new tab must not pop the history panel open by itself.
    await page.waitForTimeout(300)
    await expect(page.getByRole('option')).toHaveCount(0)
    await again.click()
    const option = page.getByRole('option', { name: /delulu tab/i })
    await expect(option).toBeVisible()
    await page.getByRole('button', { name: 'Clear', exact: true }).click()
    await expect(option).toHaveCount(0)
  })
})

test.describe('mini apps', () => {
  test('drawer is visible over the page, traps focus and returns it to the button', async ({ page }) => {
    await seedOnboarded(page)
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Clock and greeting' })).toBeVisible()

    const trigger = page.getByRole('button', { name: 'Open mini apps' })
    await trigger.click()
    const drawer = page.getByRole('dialog', { name: 'Mini apps' })
    await expect(drawer).toBeVisible()
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"][aria-label="Mini apps"]'))).toBe(true)

    await page.keyboard.press('Shift+Tab')
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"][aria-label="Mini apps"]'))).toBe(true)

    await page.getByRole('button', { name: 'Notes', exact: true }).click()
    const notes = page.getByRole('textbox', { name: 'Notes' })
    await expect(notes).toBeVisible()
    await expect(notes).toBeFocused()
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab')
      expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true)
    }
    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
})

test.describe('shortcut icons', () => {
  test('keeps a chosen preset icon after saving', async ({ page }) => {
    await seedOnboarded(page, { settings: { layoutMode: 'detailed' } })
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Quick apps' })).toBeVisible()

    const tile = page.locator('a[title="GitHub"]')
    await expect(tile).toBeVisible()
    await tile.hover()
    await page.getByRole('button', { name: 'Options for GitHub' }).click()
    await page.getByRole('menuitem', { name: 'Edit' }).click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('radio', { name: 'Icon', exact: true }).click()
    await dialog.getByRole('button', { name: 'code', exact: true }).click()
    await dialog.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(dialog).toHaveCount(0)

    await expect(tile.locator('svg')).toHaveCount(1)
    await expect(tile.locator('img')).toHaveCount(0)
  })
})

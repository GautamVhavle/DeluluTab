import { expect, test } from '@playwright/test'
import { seedOnboarded } from './helpers'

test.use({ reducedMotion: 'no-preference', colorScheme: 'dark' })

test('light and dark ease instead of snapping', async ({ page }) => {
  await seedOnboarded(page)
  await page.goto('/')
  const toggle = page.getByRole('button', { name: /switch to light mode/i })
  await expect(toggle).toBeVisible()
  const read = () => page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor)
  const before = await read()
  expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(true)

  // Record every root-class change and the transition duration it produces, so a slow
  // parallel worker cannot make the fade look like a snap when the sample is read late.
  await page.evaluate(() => {
    const log: { cls: string; duration: string }[] = []
    ;(window as unknown as { __themeLog: typeof log }).__themeLog = log
    const root = document.documentElement
    new MutationObserver(() => log.push({ cls: root.className, duration: getComputedStyle(document.body).transitionDuration })).observe(root, {
      attributes: true,
      attributeFilter: ['class'],
    })
  })

  await toggle.click()
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(false)
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('theme-fade'))).toBe(false)
  const log = await page.evaluate(() => (window as unknown as { __themeLog: { cls: string; duration: string }[] }).__themeLog)
  expect(log.some((entry) => entry.cls.includes('theme-fade') && entry.duration.includes('0.7s'))).toBe(true)
  expect(log.at(-1)?.cls.includes('dark')).toBe(false)
  const after = await read()
  expect(before).not.toBe(after)
})

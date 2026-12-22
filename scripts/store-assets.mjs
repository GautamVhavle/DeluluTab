#!/usr/bin/env node
/**
 * README and store images from the running page: Focus, Detailed, command palette,
 * widget settings, keyboard shortcuts, mini apps, edit layout, mobile, light theme and
 * the 440x280 promo tile, written to store/.
 *
 *   npm run store:assets
 *
 * Runs against a Vite dev server (so feed proxies fill the news rail) unless `--url` points at
 * a running server. Needs Playwright's Chromium (npx playwright install chromium). Set
 * CHROME_PATH to use an existing Chromium/Chrome binary instead.
 */
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'store')
const given = process.argv.indexOf('--url')
const URL = given > -1 ? process.argv[given + 1] : 'http://localhost:5198/'

mkdirSync(out, { recursive: true })

const server = given === -1
  ? spawn('npx', ['vite', '--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore' })
  : null
const stop = () => server?.kill()
process.on('exit', stop)

async function waitForServer() {
  for (let i = 0; i < 150; i++) {
    try {
      if ((await fetch(URL)).ok) return
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error('vite did not start')
}

/** Greeting Gautam, weather Hyderabad, Night earth behind the cards, welcome tour already done. */
const BASE_SETTINGS = {
  onboarded: true,
  userName: 'Gautam',
  layoutMode: 'detailed',
  backgroundSource: 'video',
  ambientVideo: 'night-earth',
  weatherLocation: { name: 'Hyderabad', latitude: 17.385, longitude: 78.4867 },
}

const DEMO_NOTE = '# Launch plan\n\n- Ship a calm new tab\n- **Keep every note local**\n- [x] Add keyboard chords\n- [ ] Try the focus timer'

function seed(settings = {}, extra = {}) {
  return {
    state: {
      settings: { ...BASE_SETTINGS, ...settings },
      ...extra,
    },
    version: 12,
  }
}

async function makeContext(browser, { viewport, deviceScaleFactor = 1, colorScheme = 'dark', store = seed() }) {
  const context = await browser.newContext({ viewport, deviceScaleFactor, colorScheme, reducedMotion: 'reduce' })
  await context.addInitScript((initial) => {
    try {
      if (!localStorage.getItem('delulutab:store')) localStorage.setItem('delulutab:store', JSON.stringify(initial))
    } catch {
      // Sandboxed widget frames have no storage access.
    }
  }, store)
  return context
}

async function waitForNewsImages(page) {
  await page
    .waitForFunction(
      () => {
        const imgs = [...document.querySelectorAll('[aria-label="News"] a img')].slice(0, 6)
        return imgs.filter((img) => img.complete && img.naturalWidth > 0).length >= 3
      },
      null,
      { timeout: 8000 },
    )
    .catch(() => {})
}

async function waitForPage(page, mode) {
  await page.goto(URL, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('.react-grid-item')
  const clock = page.getByRole('region', { name: 'Clock and greeting' })
  await clock.waitFor({ timeout: 15000 })
  await clock.getByText('Gautam').first().waitFor({ timeout: 15000 })
  await page.locator('video[poster*="night-earth"]').first().waitFor({ timeout: 15000 })
  await page.getByRole('radio', { name: mode === 'focus' ? 'Focus' : 'Detailed', exact: true }).waitFor()
  if (mode === 'detailed') {
    await page.getByRole('region', { name: 'Search and ask' }).waitFor({ timeout: 15000 })
    await page.getByRole('region', { name: 'Quick apps' }).waitFor({ timeout: 15000 })
    await page.getByText('Hyderabad').waitFor({ timeout: 15000 })
    await page.getByText(/\d+°/).first().waitFor({ timeout: 15000 })
    await page.getByRole('region', { name: 'Daily quote' }).waitFor({ timeout: 15000 })
    await page.getByRole('region', { name: 'News' }).waitFor({ timeout: 20000 })
    await page.locator('[aria-label="News"] a').first().waitFor({ timeout: 20000 })
    await waitForNewsImages(page)
  } else {
    await page.locator('input[name="q"]').waitFor({ timeout: 15000 })
  }
  await page.waitForTimeout(600)
}

try {
  await waitForServer()
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })

  // Focus
  {
    const context = await makeContext(browser, { viewport: { width: 1280, height: 1100 }, store: seed({ ...BASE_SETTINGS, layoutMode: 'focus' }, { notes: DEMO_NOTE }) })
    const page = await context.newPage()
    await waitForPage(page, 'focus')
    await page.screenshot({ path: path.join(out, 'screenshot-1-focus.png') })
    console.log('  store/screenshot-1-focus.png')
    await context.close()
  }

  // Detailed + overlays from one page
  {
    const context = await makeContext(browser, { viewport: { width: 1280, height: 1280 }, store: seed({} , { notes: DEMO_NOTE }) })
    const page = await context.newPage()
    await waitForPage(page, 'detailed')
    await page.screenshot({ path: path.join(out, 'screenshot-2-detailed.png') })
    console.log('  store/screenshot-2-detailed.png')

    await page.setViewportSize({ width: 1280, height: 800 })
    await page.waitForTimeout(300)
    await page.keyboard.press(process.platform === 'darwin' ? 'Meta+KeyK' : 'Control+KeyK')
    await page.getByRole('combobox', { name: 'Search commands' }).waitFor()
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(out, 'screenshot-3-palette.png') })
    console.log('  store/screenshot-3-palette.png')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)

    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    await page.getByRole('tab', { name: 'Widgets', exact: true }).click()
    await page.waitForTimeout(800)
    await page.screenshot({ path: path.join(out, 'screenshot-4-widgets.png') })
    console.log('  store/screenshot-4-widgets.png')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)

    await page.locator('body').click({ position: { x: 20, y: 20 } })
    await page.keyboard.type('?')
    await page.getByRole('heading', { name: 'Keyboard shortcuts' }).waitFor()
    await page.waitForTimeout(400)
    await page.screenshot({ path: path.join(out, 'screenshot-6-shortcuts.png') })
    console.log('  store/screenshot-6-shortcuts.png')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)

    await page.getByRole('button', { name: 'Open mini apps' }).click()
    await page.getByRole('dialog', { name: 'Mini apps' }).waitFor()
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(out, 'screenshot-7-mini-apps.png') })
    console.log('  store/screenshot-7-mini-apps.png')
    await page.getByRole('button', { name: 'Notes', exact: true }).click()
    await page.getByRole('textbox', { name: 'Notes' }).waitFor()
    await page.waitForTimeout(350)
    await page.screenshot({ path: path.join(out, 'screenshot-10-notes.png') })
    console.log('  store/screenshot-10-notes.png')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)

    await page.getByRole('button', { name: 'Customize layout' }).click()
    await page.waitForTimeout(700)
    await page.screenshot({ path: path.join(out, 'screenshot-5-edit-layout.png') })
    console.log('  store/screenshot-5-edit-layout.png')
    await context.close()
  }

  // Mobile Focus
  {
    const context = await makeContext(browser, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, store: seed({ layoutMode: 'focus' }, { notes: DEMO_NOTE }) })
    const page = await context.newPage()
    await waitForPage(page, 'focus')
    await page.screenshot({ path: path.join(out, 'screenshot-8-mobile.png') })
    console.log('  store/screenshot-8-mobile.png')
    await context.close()
  }

  // Light theme Detailed over a light gradient
  {
    const store = seed({ theme: 'light', backgroundSource: 'gradient', gradientPreset: 'blue-sky', gradientColors: [] }, { notes: DEMO_NOTE })
    const context = await makeContext(browser, { viewport: { width: 1280, height: 1000 }, colorScheme: 'light', store })
    const page = await context.newPage()
    await page.goto(URL, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.react-grid-item')
    const clock = page.getByRole('region', { name: 'Clock and greeting' })
    await clock.waitFor({ timeout: 15000 })
    await clock.getByText('Gautam').first().waitFor({ timeout: 15000 })
    await page.getByText('Hyderabad').waitFor({ timeout: 15000 })
    await page.getByRole('region', { name: 'Quick apps' }).waitFor({ timeout: 15000 })
    await page.getByRole('region', { name: 'News' }).waitFor({ timeout: 20000 })
    await page.locator('[aria-label="News"] a').first().waitFor({ timeout: 20000 })
    await waitForNewsImages(page)
    await page.waitForTimeout(700)
    await page.screenshot({ path: path.join(out, 'screenshot-9-light.png') })
    console.log('  store/screenshot-9-light.png')
    await context.close()
  }

  // First-run onboarding page (fresh browser context, no saved state)
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark', reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(URL, { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { name: 'Welcome to DeluluTab' }).waitFor({ timeout: 20000 })
    await page.waitForTimeout(700)
    await page.screenshot({ path: path.join(out, 'screenshot-11-onboarding.png') })
    console.log('  store/screenshot-11-onboarding.png')
    await context.close()
  }

  const icon = readFileSync(path.join(root, 'public', 'icons', 'icon-128.png')).toString('base64')
  const tile = await browser.newPage({ viewport: { width: 440, height: 280 }, deviceScaleFactor: 1 })
  await tile.setContent(`<!doctype html><html><body style="margin:0;width:440px;height:280px;overflow:hidden;font-family:Inter,system-ui,sans-serif;
    background:radial-gradient(120% 90% at 0% 0%,#7c3aed 0%,transparent 55%),radial-gradient(90% 80% at 100% 10%,#22d3ee 0%,transparent 55%),radial-gradient(100% 90% at 60% 110%,#e11d48 0%,transparent 60%),#07060f;color:#fff">
    <div style="position:absolute;inset:18px;border-radius:22px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);backdrop-filter:blur(14px)"></div>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 44px;gap:10px">
      <div style="display:flex;align-items:center;gap:14px"><img src="data:image/png;base64,${icon}" width="52" height="52" style="border-radius:14px"/>
      <span style="font-size:34px;font-weight:700;letter-spacing:-.02em">DeluluTab</span></div>
      <div style="font-size:17px;line-height:1.35;color:rgba(255,255,255,.82);max-width:330px">Search the web or ask an AI from one bar. Widgets you arrange, kept on your device.</div>
    </div></body></html>`)
  await tile.screenshot({ path: path.join(out, 'promo-small-440x280.png') })
  console.log('  store/promo-small-440x280.png')
  await browser.close()
} finally {
  stop()
}

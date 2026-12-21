import type { Page } from '@playwright/test'

/** Pre-seeds persisted settings so tests start past the first-run welcome wizard. */
export async function seedOnboarded(page: Page, state: Record<string, unknown> = {}) {
  await page.addInitScript((seed) => {
    if (localStorage.getItem('delulutab:store')) return
    localStorage.setItem('delulutab:store', JSON.stringify(seed))
  }, {
    state: {
      ...state,
      settings: { onboarded: true, ...((state.settings as Record<string, unknown> | undefined) ?? {}) },
    },
    version: 12,
  })
}

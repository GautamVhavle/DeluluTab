import type { Page } from '@playwright/test'

/** Pre-seeds persisted settings so tests start past the first-run onboarding page. */
export async function seedOnboarded(page: Page, state: Record<string, unknown> = {}) {
  await page.addInitScript((seed) => {
    try {
      if (localStorage.getItem('delulutab:store')) return
      localStorage.setItem('delulutab:store', JSON.stringify(seed))
    } catch {
      // Sandboxed widget frames have no storage access; the new tab page itself is what needs the seed.
    }
  }, {
    state: {
      ...state,
      settings: { onboarded: true, ...((state.settings as Record<string, unknown> | undefined) ?? {}) },
    },
    version: 12,
  })
}

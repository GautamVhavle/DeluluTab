import { describe, expect, it } from 'vitest'
import { migratePersistedState } from './migrations'

describe('migratePersistedState', () => {
  it('turns the legacy news switch on so existing installs keep the rail', async () => {
    const out = await migratePersistedState({ widgets: { news: false, clock: true, notes: false } }, 11)
    expect(out.widgets.news).toBe(true)
    expect(out.widgets.clock).toBe(true)
    expect(out.widgets.notes).toBe(false)
  })

  it('leaves news off once the install is already on v12', async () => {
    const out = await migratePersistedState({ widgets: { news: false } }, 12)
    expect(out.widgets.news).toBe(false)
  })

  it('moves Detailed back to Focus for older installs', async () => {
    const out = await migratePersistedState({ settings: { layoutMode: 'detailed', userName: 'Gautam' } }, 10)
    expect(out.settings.layoutMode).toBe('focus')
    expect(out.settings.userName).toBe('Gautam')
  })

  it('resets an empty greeting name to Cat', async () => {
    const out = await migratePersistedState({ settings: { userName: '   ' } }, 9)
    expect(out.settings.userName).toBe('Cat')
  })

  it('repairs older background and engine names', async () => {
    const daily = await migratePersistedState({ settings: { backgroundSource: 'daily', dailyUrl: 'https://example.com/a.jpg' } }, 7)
    expect(daily.settings.backgroundSource).toBe('custom')
    expect(daily.settings.imageLink).toBe('https://example.com/a.jpg')

    const unsplash = await migratePersistedState({ settings: { backgroundSource: 'unsplash', searchEngine: 'ecosia', clockWeight: 'regular' } }, 4)
    expect(unsplash.settings.backgroundSource).toBe('gradient')
    expect(unsplash.settings.searchEngine).toBe('brave')
    expect(unsplash.settings.clockWeight).toBe('normal')
  })

  it('never throws on a missing blob', async () => {
    const out = await migratePersistedState(undefined, 0)
    expect(out).toBeTruthy()
  })
})

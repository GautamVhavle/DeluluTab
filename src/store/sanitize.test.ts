import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, DEFAULT_WIDGETS } from '@/config/defaults'
import type { AppState } from './appState'
import { mergePersistedState } from './sanitize'

const current = {
  settings: DEFAULT_SETTINGS,
  widgets: DEFAULT_WIDGETS,
  widgetLayouts: {},
  folders: [],
  shortcuts: [],
  chords: [],
  customWidgets: [],
  miniApps: [],
  todos: [],
  stashes: [],
  notes: '',
} as unknown as AppState

describe('mergePersistedState', () => {
  it('returns the current state when nothing usable was stored', () => {
    expect(mergePersistedState(null, current)).toBe(current)
    expect(mergePersistedState('nope', current)).toBe(current)
    expect(mergePersistedState([], current)).toBe(current)
  })

  it('keeps valid values and fills missing settings from defaults', () => {
    const merged = mergePersistedState(
      {
        settings: { theme: 'light', userName: 'Gautam' },
        widgets: { notes: true },
        notes: 'hello',
        todos: [{ id: '1', text: 'Ship it', done: false, createdAt: 5 }],
        shortcuts: [{ id: 's', title: 'Site', url: 'https://example.com/', icon: '', folderId: null }],
      },
      current,
    )
    expect(merged.settings.theme).toBe('light')
    expect(merged.settings.userName).toBe('Gautam')
    expect(merged.settings.searchEngine).toBe(DEFAULT_SETTINGS.searchEngine)
    expect(merged.widgets.notes).toBe(true)
    expect(merged.widgets.clock).toBe(true)
    expect(merged.notes).toBe('hello')
    expect(merged.todos).toHaveLength(1)
    expect(merged.shortcuts).toHaveLength(1)
  })

  it('replaces corrupt lists instead of passing them to components', () => {
    const merged = mergePersistedState(
      {
        folders: 'not an array',
        shortcuts: { nope: true },
        chords: 7,
        customWidgets: 'bad',
        miniApps: null,
        todos: 'bad',
        stashes: [{ id: 'g', name: 'Group', createdAt: 1, tabs: 'bad' }],
      },
      current,
    )
    expect(merged.folders).toEqual([])
    expect(merged.shortcuts).toEqual([])
    expect(merged.chords).toEqual([])
    expect(merged.customWidgets).toEqual([])
    expect(merged.miniApps).toEqual([])
    expect(merged.todos).toEqual([])
    expect(merged.stashes[0].tabs).toEqual([])
  })

  it('repairs malformed nested settings fields', () => {
    const merged = mergePersistedState(
      {
        settings: {
          userName: 'Gautam',
          newsTopics: 'tech',
          newsProviders: null,
          gradientColors: 'blue',
          solidCustom: 12,
          customQuotes: 'quotes',
          greetings: 'oops',
          weatherLocation: 'Hyderabad',
        },
      },
      current,
    )
    expect(merged.settings.userName).toBe('Gautam')
    expect(merged.settings.newsTopics).toEqual(DEFAULT_SETTINGS.newsTopics)
    expect(merged.settings.newsProviders).toEqual({})
    expect(merged.settings.gradientColors).toEqual(DEFAULT_SETTINGS.gradientColors)
    expect(merged.settings.solidCustom).toEqual(DEFAULT_SETTINGS.solidCustom)
    expect(merged.settings.customQuotes).toEqual(DEFAULT_SETTINGS.customQuotes)
    expect(merged.settings.greetings).toBeNull()
    expect(merged.settings.weatherLocation).toBeNull()
  })

  it('does not let stray persisted keys leak into actions', () => {
    const merged = mergePersistedState({ updateSettings: 'hacked', notes: 123 } as Record<string, unknown>, current)
    expect((merged as unknown as Record<string, unknown>).updateSettings).toBeUndefined()
    expect(merged.notes).toBe('')
  })

  it('validates saved weather coordinates and tidies the place name', () => {
    const bad = mergePersistedState({ settings: { weatherLocation: { name: 'X', latitude: '20', longitude: 78 } } }, current)
    expect(bad.settings.weatherLocation).toBeNull()
    const outOfRange = mergePersistedState({ settings: { weatherLocation: { name: 'X', latitude: 120, longitude: 78 } } }, current)
    expect(outOfRange.settings.weatherLocation).toBeNull()
    const good = mergePersistedState(
      { settings: { weatherLocation: { name: '  Hyderabad  ', latitude: 17.38, longitude: 78.48 } } },
      current,
    )
    expect(good.settings.weatherLocation).toEqual({ name: 'Hyderabad', latitude: 17.38, longitude: 78.48 })
  })
})

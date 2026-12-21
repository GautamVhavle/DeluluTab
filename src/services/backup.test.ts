import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, DEFAULT_WIDGETS } from '@/config/defaults'
import { buildBackup, parseBackup, type BackupData } from './backup'

const CLIENT_ID = '0123456789abcdef0123456789abcdef'

const state = (extra: Partial<BackupData> = {}): BackupData => ({
  settings: DEFAULT_SETTINGS,
  folders: [],
  shortcuts: [],
  chords: [],
  widgets: DEFAULT_WIDGETS,
  ...extra,
})

describe('backup connections', () => {
  it('round-trips the GitHub username and Spotify Client ID', () => {
    const file = buildBackup(state({ connections: { githubUsername: 'octocat', spotifyClientId: CLIENT_ID } }), { includeNotes: false, appVersion: 'test' })
    const parsed = parseBackup(JSON.stringify(file))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.data.connections).toEqual({ githubUsername: 'octocat', spotifyClientId: CLIENT_ID })
    expect(parsed.summary.connections).toBe(2)
  })

  it('never writes tokens, even if handed some', () => {
    const sneaky = { githubUsername: 'octocat', spotifyClientId: CLIENT_ID, accessToken: 'secret-access', refreshToken: 'secret-refresh' }
    const file = buildBackup(state({ connections: sneaky as BackupData['connections'] }), { includeNotes: true, appVersion: 'test' })
    const text = JSON.stringify(file)
    expect(text).not.toContain('secret-access')
    expect(text).not.toContain('secret-refresh')
  })

  it('drops connection values that are not valid', () => {
    const file = buildBackup(state(), { includeNotes: false, appVersion: 'test' })
    const tampered = { ...file, data: { ...file.data, connections: { githubUsername: '-bad name-', spotifyClientId: 'nope', refreshToken: 'x' } } }
    const parsed = parseBackup(JSON.stringify(tampered))
    expect(parsed.ok && parsed.data.connections).toBeFalsy()
  })

  it('keeps a live background choice and drops an unknown one', () => {
    const file = buildBackup(state({ settings: { ...DEFAULT_SETTINGS, backgroundSource: 'video', ambientVideo: 'open-water' } }), { includeNotes: false, appVersion: 'test' })
    const parsed = parseBackup(JSON.stringify(file))
    expect(parsed.ok && parsed.data.settings.backgroundSource).toBe('video')
    expect(parsed.ok && parsed.data.settings.ambientVideo).toBe('open-water')
    const bad = { ...file, data: { ...file.data, settings: { ...file.data.settings, ambientVideo: 'not-a-scene' } } }
    const again = parseBackup(JSON.stringify(bad))
    expect(again.ok && again.data.settings.ambientVideo).toBe('night-earth')
  })

  it('keeps a custom gradient palette and drops a bad stop', () => {
    const file = buildBackup(state({ settings: { ...DEFAULT_SETTINGS, gradientColors: ['#eaf4fc', '#1e50a2'] } }), { includeNotes: false, appVersion: 'test' })
    const parsed = parseBackup(JSON.stringify(file))
    expect(parsed.ok && parsed.data.settings.gradientColors).toEqual(['#eaf4fc', '#1e50a2'])
    const bad = { ...file, data: { ...file.data, settings: { ...file.data.settings, gradientColors: ['#eaf4fc', 'nope', '#ffffff'] } } }
    const again = parseBackup(JSON.stringify(bad))
    expect(again.ok && again.data.settings.gradientColors).toEqual(['#eaf4fc', '#ffffff'])
  })

  it('turns an old picture link into an upload and drops Bing', () => {
    const file = buildBackup(state(), { includeNotes: false, appVersion: 'test' })
    const linked = {
      ...file,
      data: { ...file.data, settings: { ...file.data.settings, backgroundSource: 'daily', dailyProvider: 'link', dailyUrl: 'https://example.com/photo.jpg' } },
    }
    const parsed = parseBackup(JSON.stringify(linked))
    expect(parsed.ok && parsed.data.settings.backgroundSource).toBe('custom')
    expect(parsed.ok && parsed.data.settings.imageLink).toBe('https://example.com/photo.jpg')
    const bing = {
      ...file,
      data: { ...file.data, settings: { ...file.data.settings, backgroundSource: 'daily', dailyProvider: 'bing', bingImage: 'abc' } },
    }
    const again = parseBackup(JSON.stringify(bing))
    expect(again.ok && again.data.settings.backgroundSource).toBe('video')
    expect(again.ok && again.data.settings.imageLink).toBe('')
  })

  it('keeps the search mode setting', () => {
    const file = buildBackup(state({ settings: { ...DEFAULT_SETTINGS, commandMode: 'ai' } }), { includeNotes: false, appVersion: 'test' })
    const parsed = parseBackup(JSON.stringify(file))
    expect(parsed.ok && parsed.data.settings.commandMode).toBe('ai')
  })
})

describe('backup mini apps and onboarding', () => {
  const miniApps = [
    { id: '11111111-1111-4111-8111-111111111111', name: 'Sudoku', html: '<h1>Sudoku</h1>' },
    { id: '22222222-2222-4222-8222-222222222222', name: 'Timer', html: '<p>Hello</p>' },
  ]

  it('round-trips mini apps and reports them in the summary', () => {
    const file = buildBackup(state({ miniApps }), { includeNotes: false, appVersion: 'test' })
    const parsed = parseBackup(JSON.stringify(file))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.data.miniApps).toEqual(miniApps)
    expect(parsed.summary.miniApps).toBe(2)
  })

  it('skips broken mini apps and warns', () => {
    const file = buildBackup(state(), { includeNotes: false, appVersion: 'test' })
    const tampered = { ...file, data: { ...file.data, miniApps: [{ name: 'no html' }, miniApps[0], miniApps[1]] } }
    const parsed = parseBackup(JSON.stringify(tampered))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.data.miniApps).toHaveLength(2)
    expect(parsed.warnings.some((warning) => warning.includes('mini app'))).toBe(true)
  })

  it('treats an old backup without mini apps as "not included"', () => {
    const file = buildBackup(state(), { includeNotes: false, appVersion: 'test' })
    const old = { ...file, data: { ...file.data } }
    delete (old.data as { miniApps?: unknown }).miniApps
    const parsed = parseBackup(JSON.stringify(old))
    expect(parsed.ok && parsed.summary.miniApps).toBeNull()
    expect(parsed.ok && parsed.data.miniApps).toBeUndefined()
  })

  it('marks old backups as already onboarded so importing does not replay the tour', () => {
    const file = buildBackup(state(), { includeNotes: false, appVersion: 'test' })
    const oldSettings = { ...file.data.settings } as Partial<typeof file.data.settings>
    delete oldSettings.onboarded
    const old = { ...file, data: { ...file.data, settings: oldSettings } }
    const parsed = parseBackup(JSON.stringify(old))
    expect(parsed.ok && parsed.data.settings.onboarded).toBe(true)
  })
})

describe('backup tasks', () => {
  it('gives imported tasks unique ids even when the file repeats one', () => {
    const file = buildBackup(
      state({
        notes: 'Notes',
        todos: [
          { id: 'same-id', text: 'First', done: false, createdAt: 1 },
          { id: 'same-id', text: 'Second', done: true, createdAt: 2 },
        ],
      }),
      { includeNotes: true, appVersion: 'test' },
    )
    const parsed = parseBackup(JSON.stringify(file))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    const ids = parsed.data.todos?.map((todo) => todo.id) ?? []
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
  })
})

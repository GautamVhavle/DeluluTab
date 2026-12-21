import { describe, expect, it } from 'vitest'
import { shortcutIconKind } from './shortcutIconData'

describe('shortcutIconKind', () => {
  it('prefers an explicit image over a preset or the site logo', () => {
    expect(shortcutIconKind('https://example.com/icon.png', 'https://github.com/')).toBe('image')
    expect(shortcutIconKind('data:image/png;base64,abc', 'https://github.com/')).toBe('image')
  })

  it('keeps a chosen preset icon instead of replacing it with the favicon', () => {
    expect(shortcutIconKind('code', 'https://github.com/')).toBe('preset')
    expect(shortcutIconKind('github', 'https://example.com/')).toBe('preset')
  })

  it('uses the automatic logo for blank or unknown icons, then falls back safely', () => {
    expect(shortcutIconKind('', 'https://github.com/')).toBe('logo')
    expect(shortcutIconKind('not-a-preset', 'https://github.com/')).toBe('logo')
    expect(shortcutIconKind('', '   ')).toBe('globe')
  })
})

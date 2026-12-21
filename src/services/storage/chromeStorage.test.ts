import { describe, expect, it } from 'vitest'
import { joinPersistedParts, parsePersistedPart } from './chromeStorage'

describe('split storage parsing', () => {
  it('treats missing or corrupt halves as absent', () => {
    expect(parsePersistedPart(null)).toBeNull()
    expect(parsePersistedPart('')).toBeNull()
    expect(parsePersistedPart('{broken')).toBeNull()
    expect(parsePersistedPart('"text"')).toBeNull()
    expect(parsePersistedPart(JSON.stringify({ state: [], version: 'x' }))).toEqual({ state: {}, version: 0 })
  })

  it('reads a valid part', () => {
    expect(parsePersistedPart(JSON.stringify({ state: { notes: 'hi' }, version: 12 }))).toEqual({ state: { notes: 'hi' }, version: 12 })
  })

  it('merges sync and local halves with local fields winning', () => {
    const rest = JSON.stringify({ state: { settings: { theme: 'light' }, shortcuts: [] }, version: 12 })
    const local = JSON.stringify({ state: { notes: 'local note' }, version: 12 })
    expect(joinPersistedParts(rest, local)).toBe(JSON.stringify({ state: { settings: { theme: 'light' }, shortcuts: [], notes: 'local note' }, version: 12 }))
  })

  it('recovers when one half is corrupt', () => {
    const local = JSON.stringify({ state: { notes: 'kept' }, version: 12 })
    expect(joinPersistedParts('{bad json', local)).toBe(JSON.stringify({ state: { notes: 'kept' }, version: 12 }))
    const rest = JSON.stringify({ state: { settings: { theme: 'dark' } }, version: 12 })
    expect(joinPersistedParts(rest, 'oops')).toBe(JSON.stringify({ state: { settings: { theme: 'dark' } }, version: 12 }))
    expect(joinPersistedParts('bad', 'also bad')).toBeNull()
  })
})

import { describe, expect, it } from 'vitest'
import { MAX_SEARCH_HISTORY, nextSearchHistory, parseSearchHistory, type SearchHistoryEntry } from './searchHistory'

const entry = (query: string, mode: 'web' | 'ai' = 'web'): SearchHistoryEntry => ({ query, mode, target: 'Google', at: 1 })

describe('search history', () => {
  it('puts the newest query first and ignores blanks', () => {
    let list = nextSearchHistory([], entry('monad', 'web'))
    list = nextSearchHistory(list, entry('   ', 'web'))
    list = nextSearchHistory(list, entry('  vectors  ', 'ai'))
    expect(list.map((item) => item.query)).toEqual(['vectors', 'monad'])
    expect(list[0]).toMatchObject({ mode: 'ai', target: 'Google' })
  })

  it('dedupes case-insensitively within the same mode but keeps the other mode', () => {
    let list = nextSearchHistory([], entry('Rust', 'web'))
    list = nextSearchHistory(list, entry('rust', 'web'))
    list = nextSearchHistory(list, entry('rust', 'ai'))
    expect(list).toHaveLength(2)
    expect(list.map((item) => item.mode)).toEqual(['ai', 'web'])
  })

  it('caps the list at the maximum', () => {
    let list: SearchHistoryEntry[] = []
    for (let i = 0; i < MAX_SEARCH_HISTORY + 5; i++) list = nextSearchHistory(list, entry(`query ${i}`))
    expect(list).toHaveLength(MAX_SEARCH_HISTORY)
    expect(list[0].query).toBe(`query ${MAX_SEARCH_HISTORY + 4}`)
  })

  it('drops malformed stored rows', () => {
    expect(parseSearchHistory('nope')).toEqual([])
    expect(parseSearchHistory([null, { query: '' }, { query: 'good', mode: 'weird', target: 4 }, { query: 'ok', mode: 'ai', target: 'ChatGPT', at: 10 }])).toEqual([
      { query: 'good', mode: 'web', target: '', at: 0 },
      { query: 'ok', mode: 'ai', target: 'ChatGPT', at: 10 },
    ])
  })
})

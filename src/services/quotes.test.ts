import { afterEach, describe, expect, it, vi } from 'vitest'
import { quoteAt } from '@/config/quotes'
import { loadQuotes, quotesFromJson } from './quotes'

describe('quoteAt', () => {
  const list = [
    { text: 'One', by: 'A' },
    { text: 'Two', by: 'B' },
  ]

  it('changes with the minute and wraps around', () => {
    expect(quoteAt(list, 0)?.text).toBe('One')
    expect(quoteAt(list, 1)?.text).toBe('Two')
    expect(quoteAt(list, 1, 1)?.text).toBe('One')
    expect(quoteAt([], 4)).toBeNull()
  })
})

describe('quotesFromJson', () => {
  it('reads DeluluTab, ZenQuotes and Quotable shapes', () => {
    expect(quotesFromJson([{ text: 'Be kind.', by: 'DeluluTab' }])).toEqual([{ text: 'Be kind.', by: 'DeluluTab' }])
    expect(quotesFromJson([{ q: 'Stay', a: 'Zen' }])).toEqual([{ text: 'Stay', by: 'Zen' }])
    expect(quotesFromJson({ results: [{ content: 'Begin', author: 'Ada' }] })).toEqual([{ text: 'Begin', by: 'Ada' }])
  })
})

describe('loadQuotes', () => {
  afterEach(() => vi.unstubAllGlobals())

  const ok = (body: string) => ({ ok: true, text: async () => body }) as Response

  it('uses the dev proxy first for remote lists', async () => {
    const calls: string[] = []
    vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
      calls.push(String(input))
      return ok(JSON.stringify([{ text: 'Proxied', by: 'Local' }]))
    })
    const list = await loadQuotes('url', 'https://example.com/quotes-proxy-test.json')
    expect(list).toEqual([{ text: 'Proxied', by: 'Local' }])
    expect(calls[0]).toContain('./quote-proxy')
  })

  it('explains invalid JSON instead of surfacing a parser error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ok('<html>not json</html>')))
    await expect(loadQuotes('url', 'https://example.com/quotes-bad-json.json')).rejects.toThrow(/valid JSON/i)
  })
})

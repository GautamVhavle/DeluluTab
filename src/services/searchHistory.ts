import type { CommandMode } from '@/types'

export interface SearchHistoryEntry {
  query: string
  mode: CommandMode
  target: string
  at: number
}

export const SEARCH_HISTORY_KEY = 'delulutab:search-history'
export const MAX_SEARCH_HISTORY = 8
const MAX_QUERY = 160

/** Keeps the list small and ordered: newest first, one entry per query + mode, trimmed and deduped. */
export function nextSearchHistory(entries: SearchHistoryEntry[], entry: Omit<SearchHistoryEntry, 'at'> & { at?: number }): SearchHistoryEntry[] {
  const query = entry.query.trim().slice(0, MAX_QUERY)
  if (!query) return entries
  const clean: SearchHistoryEntry = {
    query,
    mode: entry.mode === 'ai' ? 'ai' : 'web',
    target: typeof entry.target === 'string' ? entry.target.slice(0, 40) : '',
    at: typeof entry.at === 'number' && Number.isFinite(entry.at) ? entry.at : Date.now(),
  }
  return [clean, ...entries.filter((item) => !(item.query.toLowerCase() === query.toLowerCase() && item.mode === clean.mode))].slice(0, MAX_SEARCH_HISTORY)
}

export function parseSearchHistory(raw: unknown): SearchHistoryEntry[] {
  if (!Array.isArray(raw)) return []
  const out: SearchHistoryEntry[] = []
  for (const item of raw.slice(0, MAX_SEARCH_HISTORY)) {
    if (typeof item !== 'object' || item === null) continue
    const row = item as Record<string, unknown>
    const query = typeof row.query === 'string' ? row.query.trim().slice(0, MAX_QUERY) : ''
    if (!query) continue
    out.push({
      query,
      mode: row.mode === 'ai' ? 'ai' : 'web',
      target: typeof row.target === 'string' ? row.target.slice(0, 40) : '',
      at: typeof row.at === 'number' && Number.isFinite(row.at) ? row.at : 0,
    })
  }
  return out
}

export function readSearchHistory(): SearchHistoryEntry[] {
  if (typeof localStorage === 'undefined') return []
  try {
    return parseSearchHistory(JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY) ?? '[]'))
  } catch {
    return []
  }
}

export function rememberSearch(entry: Omit<SearchHistoryEntry, 'at'>): SearchHistoryEntry[] {
  const next = nextSearchHistory(readSearchHistory(), entry)
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next))
    } catch {
      // History is a convenience; storage can be blocked.
    }
  }
  return next
}

export function clearSearchHistory() {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.removeItem(SEARCH_HISTORY_KEY)
  } catch {
    // Ignore blocked storage.
  }
}

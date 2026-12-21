import type { StateStorage } from 'zustand/middleware'
import { extensionStoragePort, type StorageAreaPort, type StoragePort } from './StorageAdapter'

type Area = 'sync' | 'local'

const port: StoragePort | null = extensionStoragePort()
const areaOf = (port: StoragePort, area: Area): StorageAreaPort => (area === 'sync' ? port.sync : port.local)

/**
 * chrome.storage.onChanged also fires in the tab that did the write. Remembering our recent writes lets
 * listeners ignore those echoes; otherwise an echo of keystroke N can land after keystroke N+1 and roll the state back.
 */
const recentWrites: string[] = []
const trackWrite = (value: string) => {
  recentWrites.push(value)
  if (recentWrites.length > 50) recentWrites.shift()
}
const isOwnEcho = (value: unknown) => typeof value === 'string' && recentWrites.includes(value)

/**
 * Zustand `StateStorage` backed by chrome.storage.<area>.
 * Falls back to localStorage when chrome.storage is unavailable (`npm run dev`).
 */
export function createChromeStorage(area: Area = 'sync'): StateStorage {
  return {
    getItem: async (name) => {
      if (!port) return localStorage.getItem(name)
      const result = await areaOf(port, area).get(name)
      const value = result[name]
      return typeof value === 'string' ? value : null
    },
    setItem: async (name, value) => {
      if (!port) return localStorage.setItem(name, value)
      trackWrite(value)
      try {
        await areaOf(port, area).set({ [name]: value })
      } catch (err) {
        // chrome.storage.sync caps items at 8KB (100KB total); don't lose data when exceeded.
        if (area === 'sync') {
          console.warn('[DeluluTab] sync storage write failed, saving locally instead', err)
          await port.local.set({ [name]: value })
        } else {
          throw err
        }
      }
    },
    removeItem: async (name) => {
      if (!port) return localStorage.removeItem(name)
      await areaOf(port, area).remove(name)
    },
  }
}

/**
 * Calls `onChange` when any of `names` is changed from elsewhere (another New Tab, another device).
 * Changes this tab made itself are ignored. Returns an unsubscribe function.
 */
export function subscribeToExternalChanges(names: string | string[], onChange: () => void): () => void {
  const watched = Array.isArray(names) ? names : [names]
  if (!port) {
    const handler = (e: StorageEvent) => e.key && watched.includes(e.key) && onChange()
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }
  return port.subscribe((changes, areaName) => {
    if (areaName !== 'sync' && areaName !== 'local') return
    const external = watched.some((n) => n in changes && !isOwnEcho(changes[n].newValue))
    if (external) onChange()
  })
}

/** Keys a split store writes besides the main one. */
export const splitKeys = (name: string) => [name, `${name}:local`, `${name}:rest`]

/** Parses one persisted half. Hand-edited or truncated JSON is treated as missing instead of crashing hydration. */
export function parsePersistedPart(raw: unknown): { state: Record<string, unknown>; version: number } | null {
  if (typeof raw !== 'string' || !raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const state = parsed.state && typeof parsed.state === 'object' && !Array.isArray(parsed.state) ? (parsed.state as Record<string, unknown>) : {}
    const version = typeof parsed.version === 'number' && Number.isFinite(parsed.version) ? parsed.version : 0
    return { state, version }
  } catch {
    return null
  }
}

/** Joins the sync half and the local half, recovering when either one is corrupt. */
export function joinPersistedParts(restRaw: unknown, localRaw: unknown): string | null {
  const rest = parsePersistedPart(restRaw)
  const local = parsePersistedPart(localRaw)
  if (!rest && !local) return null
  return JSON.stringify({
    state: { ...(rest?.state ?? {}), ...(local?.state ?? {}) },
    version: rest?.version ?? local?.version ?? 0,
  })
}

/**
 * Persists a zustand store across two areas: the fields named in `localKeys` (big or private data such as
 * notes) go to chrome.storage.local, everything else to chrome.storage.sync.
 *
 * - Sync writes are skipped when nothing in the sync part changed, and debounced when it did, so neither typing
 *   in notes nor dragging a slider can hit sync's write-rate limit (about 120 a minute).
 * - Local writes are debounced and flushed when the page is hidden, so every keystroke is safe without
 *   rewriting the whole blob on each one.
 * - If the sync part ever exceeds sync's 8KB item limit it is kept in local storage instead, and read back from there.
 */
export function createSplitStorage(localKeys: string[], debounceMs = 250, syncDebounceMs = 600): StateStorage {
  let lastSync: string | null = null
  let pendingLocal: { name: string; value: string } | null = null
  let pendingSync: { name: string; value: string } | null = null
  let localTimer: ReturnType<typeof setTimeout> | undefined
  let syncTimer: ReturnType<typeof setTimeout> | undefined

  const writeLocal = async () => {
    clearTimeout(localTimer)
    if (!pendingLocal) return
    const { name, value } = pendingLocal
    pendingLocal = null
    if (!port) return
    trackWrite(value)
    try {
      await port.local.set({ [`${name}:local`]: value })
    } catch (err) {
      // Runs from a timer or page-exit handler, so nothing could catch this; a failed background save must not throw.
      console.warn('[DeluluTab] saving notes and tasks failed', err)
    }
  }

  const writeSync = async () => {
    clearTimeout(syncTimer)
    if (!pendingSync) return
    const { name, value } = pendingSync
    pendingSync = null
    if (!port || value === lastSync) return
    lastSync = value
    trackWrite(value)
    try {
      await port.sync.set({ [name]: value })
      await port.local.remove(`${name}:rest`)
    } catch (err) {
      console.warn('[DeluluTab] sync storage write failed, keeping settings locally instead', err)
      trackWrite(value)
      try {
        await port.local.set({ [`${name}:rest`]: value })
      } catch (fallbackErr) {
        // Both areas refused (e.g. the extension was reloaded under an open tab). Nothing more to try.
        console.warn('[DeluluTab] settings could not be saved', fallbackErr)
      }
    }
  }

  const flush = () => Promise.all([writeLocal(), writeSync()])

  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => void flush())
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && void flush())
  }

  const split = (value: string) => {
    let parsed: { state?: unknown; version?: unknown } = {}
    try {
      parsed = JSON.parse(value) ?? {}
    } catch {
      // A non-JSON write is treated as an empty snapshot; the store always serialises valid JSON.
    }
    const state = parsed.state && typeof parsed.state === 'object' ? (parsed.state as Record<string, unknown>) : {}
    const version = parsed.version
    const local: Record<string, unknown> = {}
    const rest: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(state)) (localKeys.includes(k) ? local : rest)[k] = v
    return { rest: JSON.stringify({ state: rest, version }), local: JSON.stringify({ state: local, version }) }
  }

  return {
    getItem: async (name) => {
      if (!port) return localStorage.getItem(name)
      const got = await port.local.get([`${name}:local`, `${name}:rest`])
      const sync = (await port.sync.get(name))[name]
      // `:rest` only exists while the sync part didn't fit in sync; it is the newer copy.
      const restRaw = typeof got[`${name}:rest`] === 'string' ? got[`${name}:rest`] : sync
      const localRaw = got[`${name}:local`]
      const joined = joinPersistedParts(restRaw, localRaw)
      lastSync = parsePersistedPart(restRaw) && typeof restRaw === 'string' ? restRaw : null
      return joined
    },

    // Writes are trailing-debounced: a slider drag or typing burst becomes one save, well inside sync's
    // write-rate limit (about 120 a minute). Anything pending is flushed when the page is hidden or closed.
    setItem: async (name, value) => {
      if (!port) return localStorage.setItem(name, value)
      const parts = split(value)

      pendingLocal = { name, value: parts.local }
      clearTimeout(localTimer)
      localTimer = setTimeout(() => void writeLocal(), debounceMs)

      if (parts.rest !== lastSync) {
        pendingSync = { name, value: parts.rest }
        clearTimeout(syncTimer)
        syncTimer = setTimeout(() => void writeSync(), syncDebounceMs)
      } else {
        pendingSync = null
        clearTimeout(syncTimer)
      }
    },

    removeItem: async (name) => {
      if (!port) return localStorage.removeItem(name)
      lastSync = null
      pendingLocal = null
      pendingSync = null
      clearTimeout(localTimer)
      clearTimeout(syncTimer)
      await port.sync.remove(name)
      await port.local.remove([`${name}:local`, `${name}:rest`])
    },
  }
}

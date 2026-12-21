import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadAmbient } from './ambientCache'

function fakeCaches() {
  const store = new Map<string, unknown>()
  const cache = {
    match: async (url: string) => store.get(url),
    put: async (url: string, response: unknown) => void store.set(url, response),
    keys: async () => [...store.keys()].map((url) => ({ url })),
    delete: async (request: { url?: string } | string) => store.delete(typeof request === 'string' ? request : (request.url ?? '')),
  }
  return { store, caches: { open: async () => cache } }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('loadAmbient', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('never lets a slow older download evict the newer cached scene', async () => {
    const { store, caches } = fakeCaches()
    const pending: Record<string, (value: { ok: boolean }) => void> = {}
    vi.stubGlobal('caches', caches)
    vi.stubGlobal('fetch', (url: string) => new Promise((resolve) => (pending[url] = resolve)))
    const a = 'https://example.com/old.mp4'
    const b = 'https://example.com/new.mp4'

    await loadAmbient(a)
    await loadAmbient(b)
    pending[b]({ ok: true })
    await flush()
    expect([...store.keys()]).toEqual([b])

    pending[a]({ ok: true })
    await flush()
    await flush()
    expect([...store.keys()]).toEqual([b])
  })
})

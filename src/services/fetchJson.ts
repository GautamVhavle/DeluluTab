/** JSON from a host that does not send CORS. The dev server can read it; the extension fetches directly. */
export async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const attempt = async (target: string) => {
    try {
      const response = await fetch(target, { signal, headers: { Accept: 'application/json' } })
      if (!response.ok) return undefined
      return (await response.json()) as unknown
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') throw err
      return undefined
    }
  }
  if (import.meta.env.DEV) {
    const proxied = await attempt(`./quote-proxy?url=${encodeURIComponent(url)}`)
    if (proxied !== undefined) return proxied
  }
  const direct = await attempt(url)
  if (direct !== undefined) return direct
  throw new Error('That source is not reachable from here.')
}

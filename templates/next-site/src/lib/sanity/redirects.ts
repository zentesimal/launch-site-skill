import { getSanityEnv } from './env'

type Redirect = { fromPath: string; toPath: string; permanent?: boolean }

let cache: { at: number; map: Map<string, Redirect> } | null = null
const TTL_MS = 60_000

function normalize(path: string): string {
  const clean = path.split('?')[0].split('#')[0]
  return clean.length > 1 ? clean.replace(/\/$/, '') : clean
}

async function loadRedirects(env: NonNullable<ReturnType<typeof getSanityEnv>>): Promise<void> {
  try {
    const query = encodeURIComponent(
      '*[_type == "redirect" && defined(fromPath) && defined(toPath)]{fromPath, toPath, permanent}'
    )
    const res = await fetch(
      `https://${env.projectId}.apicdn.sanity.io/v${env.apiVersion}/data/query/${env.dataset}?query=${query}`
    )
    const json = (await res.json()) as { result?: Redirect[] }
    cache = {
      at: Date.now(),
      map: new Map((json.result ?? []).map((r) => [normalize(r.fromPath), r]))
    }
  } catch {
    cache = { at: Date.now(), map: new Map() }
  }
}

let refreshing: Promise<void> | null = null

function refresh(env: NonNullable<ReturnType<typeof getSanityEnv>>): Promise<void> {
  refreshing ??= loadRedirects(env).finally(() => {
    refreshing = null
  })
  return refreshing
}

/**
 * Redirect documents from Sanity (created when a published slug changes), read in the proxy with
 * plain fetch and kept in memory for a minute. The webhook clears the cache when one changes.
 *
 * Stale-while-revalidate: only the first request after a cold start (or a cleared cache) waits
 * for Sanity. When the minute is up, the old list answers and a fresh one loads in the
 * background through `waitUntil` (the proxy's `event.waitUntil`), because the proxy runs before
 * the CDN cache and a wait here delays every page, cached or not.
 */
export async function findRedirect(
  pathname: string,
  waitUntil?: (promise: Promise<unknown>) => void
): Promise<Redirect | null> {
  const env = getSanityEnv()
  if (!env) return null
  if (!cache) {
    await refresh(env)
  } else if (Date.now() - cache.at > TTL_MS) {
    if (waitUntil) waitUntil(refresh(env))
    else await refresh(env)
  }
  return cache?.map.get(normalize(pathname)) ?? null
}

export function clearRedirectCache() {
  cache = null
  refreshing = null
}

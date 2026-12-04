import { getSanityEnv } from './env'

type Redirect = { fromPath: string; toPath: string; permanent?: boolean }

let cache: { at: number; map: Map<string, Redirect> } | null = null
const TTL_MS = 60_000

function normalize(path: string): string {
  const clean = path.split('?')[0].split('#')[0]
  return clean.length > 1 ? clean.replace(/\/$/, '') : clean
}

/**
 * Redirect documents from Sanity (created when a published slug changes), read in the proxy with
 * plain fetch and kept in memory for a minute. The webhook clears the cache when one changes.
 */
export async function findRedirect(pathname: string): Promise<Redirect | null> {
  const env = getSanityEnv()
  if (!env) return null
  if (!cache || Date.now() - cache.at > TTL_MS) {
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
  return cache.map.get(normalize(pathname)) ?? null
}

export function clearRedirectCache() {
  cache = null
}

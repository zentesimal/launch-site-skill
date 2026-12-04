import type { QueryParams } from 'next-sanity'
import { getClient, getPreviewClient } from './client'
import { getSanityEnv } from './env'

type FetchOptions = {
  query: string
  params?: QueryParams
  /** Cache tags: the webhook at /api/revalidate clears them when a document changes. */
  tags?: string[]
  /** Draft mode is on (the Studio's Presentation tool): read drafts, skip the cache. */
  preview?: boolean
}

/**
 * Every Sanity read goes through here. Published reads are cached until the webhook revalidates
 * their tags; without a webhook secret (local work, before deploy) they refresh every minute.
 * Returns `fallback` when Sanity isn't configured or the request fails, so pages never crash.
 */
export async function sanityFetch<T>(options: FetchOptions, fallback: T): Promise<T> {
  const env = getSanityEnv()
  const client = options.preview ? getPreviewClient() : getClient()
  if (!env || !client) return fallback
  try {
    const result = options.preview
      ? await client.fetch<T>(options.query, options.params ?? {}, { cache: 'no-store' })
      : await client.fetch<T>(options.query, options.params ?? {}, {
          next: { tags: options.tags ?? [], revalidate: env.revalidateSecret ? 3600 : 60 }
        })
    return result ?? fallback
  } catch (error) {
    console.error('[sanity] fetch failed:', (error as Error).message)
    return fallback
  }
}

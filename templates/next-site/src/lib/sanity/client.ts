import { site } from '@/config/site'
import { type SanityClient, createClient } from 'next-sanity'
import { getSanityEnv } from './env'

let published: SanityClient | null | undefined

/** Published content from the CDN. */
export function getClient(): SanityClient | null {
  if (published !== undefined) return published
  const env = getSanityEnv()
  published = env
    ? createClient({
        projectId: env.projectId,
        dataset: env.dataset,
        apiVersion: env.apiVersion,
        useCdn: true,
        perspective: 'published',
        stega: { enabled: false, studioUrl: `/${site.routes.studio}` }
      })
    : null
  return published
}

/** Drafts, with click-to-edit markers, for the Studio's Presentation tool. Needs SANITY_API_READ_TOKEN. */
export function getPreviewClient(): SanityClient | null {
  const env = getSanityEnv()
  const client = getClient()
  if (!env?.readToken || !client) return null
  return client.withConfig({
    token: env.readToken,
    useCdn: false,
    perspective: 'drafts',
    stega: { enabled: true, studioUrl: `/${site.routes.studio}` }
  })
}

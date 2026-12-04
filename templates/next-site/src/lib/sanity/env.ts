import { site } from '@/config/site'

export type SanityEnv = {
  projectId: string
  dataset: string
  apiVersion: string
  readToken?: string
  revalidateSecret?: string
}

/**
 * The Sanity connection, or null when no project is set yet. With null, every fetch returns
 * empty results: the site still builds and the sections show their empty state.
 */
export function getSanityEnv(): SanityEnv | null {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || site.sanity.projectId
  if (!projectId) return null
  return {
    projectId,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || site.sanity.dataset || 'production',
    apiVersion: site.sanity.apiVersion || '2026-11-01',
    readToken: process.env.SANITY_API_READ_TOKEN || undefined,
    revalidateSecret: process.env.SANITY_REVALIDATE_SECRET || undefined
  }
}

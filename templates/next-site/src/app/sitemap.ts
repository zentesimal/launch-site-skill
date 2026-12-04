import type { MetadataRoute } from 'next'
import { site } from '@/config/site'
import { pagePaths } from '@/content'
import { defaultLocale, localeUrl, locales } from '@/lib/i18n'
import { stripLocalePrefix } from '@/lib/i18n'
import { languageAlternates } from '@/lib/metadata'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { SLUGS_QUERY } from '@/lib/sanity/queries'
import type { SlugEntry } from '@/lib/sanity/types'

/**
 * Landing pages and section indexes in every language (with hreflang alternates), plus every
 * published post, help article and legal page. The Sanity webhook revalidates it on publish.
 */
async function slugs(type: string): Promise<SlugEntry[]> {
  return sanityFetch<SlugEntry[]>(
    {
      query: SLUGS_QUERY,
      params: { type, defaultLanguage: defaultLocale },
      tags: [type, 'sitemap']
    },
    []
  )
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const alternates = (path: string) =>
    locales.length > 1 ? { languages: languageAlternates(path) } : undefined

  const fixed = [
    ...pagePaths(),
    ...(site.sections.blog ? [`/${site.routes.blog}`] : []),
    ...(site.sections.help ? [`/${site.routes.help}`] : []),
    ...(site.sections.changelog ? [`/${site.routes.changelog}`] : [])
  ]
  const entries: MetadataRoute.Sitemap = fixed.flatMap((path) =>
    locales.map((locale) => ({
      url: localeUrl(site.url, path, locale),
      alternates: alternates(path),
      changeFrequency: 'weekly' as const,
      priority: path === '/' ? 1 : 0.8
    }))
  )

  const [posts, help, legal] = await Promise.all([
    site.sections.blog ? slugs('post') : [],
    site.sections.help ? slugs('helpArticle') : [],
    site.sections.legal.length ? slugs('legalPage') : []
  ])
  const documents: [SlugEntry[], (locale: string, slug: string) => string, number][] = [
    [posts, paths.post, 0.7],
    [help, paths.helpArticle, 0.6],
    [legal, paths.legal, 0.2]
  ]
  for (const [list, toPath, priority] of documents) {
    for (const doc of list) {
      if (!locales.includes(doc.language)) continue
      entries.push({
        url: localeUrl(site.url, stripLocalePrefix(toPath(doc.language, doc.slug)), doc.language),
        lastModified: doc._updatedAt,
        priority
      })
    }
  }
  return entries
}

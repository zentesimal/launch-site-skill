import type { Metadata } from 'next'
import { site } from '@/config/site'
import { type Locale, defaultLocale, localeUrl, locales, ogLocale } from './i18n'

export const ogImageSize = { width: 1200, height: 630 } as const

type PageMeta = {
  title: string
  description: string
  /** Locale-neutral path: `/`, `/blog/my-post`. */
  path: string
  /** Paths of this page in other languages, when they differ (translated slugs). Defaults to the same path in every language. */
  alternates?: Record<Locale, string>
  /** An image URL (from Sanity); otherwise the generated card at /og. */
  image?: { url: string; alt?: string } | null
  /** Small label above the title on the generated card ("Blog", "Help center"). */
  kicker?: string
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
  noIndex?: boolean
}

/** hreflang map for a page: every language that has it, plus x-default. */
export function languageAlternates(
  path: string,
  alternates?: Record<Locale, string>
): Record<string, string> {
  const map: Record<string, string> = {}
  const entries = alternates ?? Object.fromEntries(locales.map((l) => [l, path]))
  for (const [locale, localPath] of Object.entries(entries))
    map[locale] = localeUrl(site.url, localPath, locale)
  const fallback = entries[defaultLocale] ?? path
  map['x-default'] = localeUrl(site.url, fallback, defaultLocale)
  return map
}

/** Short hash of what the card looks like, so a new look or logo gets a new card URL past every cache. */
function cardVersion(): string {
  const source = JSON.stringify([site.name, site.logo, site.look.dark, site.look.fonts, site.url])
  let hash = 5381
  for (let i = 0; i < source.length; i++) hash = ((hash << 5) + hash + source.charCodeAt(i)) | 0
  return (hash >>> 0).toString(36)
}

export function ogCardUrl(title: string, kicker?: string): string {
  const params = new URLSearchParams({ title })
  if (kicker) params.set('kicker', kicker)
  params.set('v', cardVersion())
  return `/og?${params.toString()}`
}

const IMAGE_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp'
}

export function buildMetadata(locale: Locale, page: PageMeta): Metadata {
  const canonical = localeUrl(site.url, page.path, locale)
  const image = page.image?.url
    ? { url: page.image.url, ...ogImageSize, alt: page.image.alt ?? page.title }
    : page.path === '/' && site.ogImage
      ? {
          url: site.ogImage,
          ...ogImageSize,
          alt: page.title,
          type: IMAGE_TYPES[site.ogImage.split('.').pop()?.toLowerCase() ?? '']
        }
      : {
          url: ogCardUrl(page.title, page.kicker),
          ...ogImageSize,
          alt: page.title,
          type: 'image/png'
        }
  const languages = languageAlternates(page.path, page.alternates)

  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical, languages: locales.length > 1 ? languages : undefined },
    robots: page.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: page.title,
      description: page.description,
      url: canonical,
      siteName: site.name,
      type: page.type ?? 'website',
      locale: ogLocale(locale),
      alternateLocale: locales.filter((l) => l !== locale).map(ogLocale),
      images: [image],
      ...(page.type === 'article'
        ? { publishedTime: page.publishedTime, modifiedTime: page.modifiedTime }
        : {})
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description: page.description,
      images: [image],
      ...(site.socials.x
        ? { site: `@${site.socials.x.replace(/^.*\//, '').replace('@', '')}` }
        : {})
    }
  }
}

import { site } from '@/config/site'
import { type Locale, localeTag, localeUrl } from './i18n'
import type { FaqItem } from './sanity/types'

/*
 * JSON-LD builders. Only state what the page shows: search engines and AI answers penalise
 * structured data that disagrees with the visible page.
 */

const sameAs = () => Object.values(site.socials).filter((v): v is string => !!v)

export function organization() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.legalName || site.name,
    url: site.url,
    ...(site.logo ? { logo: `${site.url}${site.logo}` } : {}),
    ...(sameAs().length ? { sameAs: sameAs() } : {})
  }
}

export function website(locale: Locale, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: localeUrl(site.url, '/', locale),
    inLanguage: localeTag(locale),
    description
  }
}

export function faqPage(locale: Locale, items: FaqItem[]) {
  if (!items.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: localeTag(locale),
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
  }
}

export function breadcrumbs(locale: Locale, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: localeUrl(site.url, item.path, locale)
    }))
  }
}

export function article(
  locale: Locale,
  input: {
    type: 'BlogPosting' | 'TechArticle'
    title: string
    description: string
    path: string
    image?: string | null
    published?: string
    modified?: string
    author?: { name: string; url?: string; sameAs?: string[] }
  }
) {
  return {
    '@context': 'https://schema.org',
    '@type': input.type,
    headline: input.title,
    description: input.description,
    url: localeUrl(site.url, input.path, locale),
    mainEntityOfPage: localeUrl(site.url, input.path, locale),
    inLanguage: localeTag(locale),
    ...(input.image ? { image: [input.image] } : {}),
    ...(input.published ? { datePublished: input.published } : {}),
    ...(input.modified ? { dateModified: input.modified } : {}),
    author: input.author
      ? {
          '@type': 'Person',
          name: input.author.name,
          ...(input.author.url ? { url: input.author.url } : {}),
          ...(input.author.sameAs?.length ? { sameAs: input.author.sameAs } : {})
        }
      : { '@type': 'Organization', name: site.legalName || site.name, url: site.url },
    publisher: { '@type': 'Organization', name: site.legalName || site.name, url: site.url }
  }
}

export function itemList(locale: Locale, name: string, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: localeUrl(site.url, item.path, locale)
    }))
  }
}

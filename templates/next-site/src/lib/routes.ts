import { site } from '@/config/site'
import { type Locale, localePath } from './i18n'

/** Locale-aware paths for every section. Route names come from `routes` in site.config.json. */
export const paths = {
  home: (locale: Locale) => localePath('/', locale),
  page: (locale: Locale, path: string) => localePath(path, locale),
  blog: (locale: Locale) => localePath(`/${site.routes.blog}`, locale),
  post: (locale: Locale, slug: string) => localePath(`/${site.routes.blog}/${slug}`, locale),
  rss: (locale: Locale) => localePath(`/${site.routes.blog}/rss.xml`, locale),
  help: (locale: Locale) => localePath(`/${site.routes.help}`, locale),
  helpArticle: (locale: Locale, slug: string) => localePath(`/${site.routes.help}/${slug}`, locale),
  helpCategory: (locale: Locale, slug: string) =>
    localePath(`/${site.routes.help}/category/${slug}`, locale),
  changelog: (locale: Locale) => localePath(`/${site.routes.changelog}`, locale),
  legal: (locale: Locale, slug: string) => localePath(`/${site.routes.legal}/${slug}`, locale)
}

/** A link from the copy (`/blog`, `/#pricing`, `#faq`, `https://…`) in the current language. */
export function localizeHref(href: string, locale: Locale): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  const [path, hash] = href.split('#')
  const localized = localePath(path || '/', locale)
  return hash !== undefined ? `${localized}#${hash}` : localized
}

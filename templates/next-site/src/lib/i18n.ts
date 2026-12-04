import { siteConfig } from '../../siteConfig.ts'

/**
 * Languages come from site.config.json (`languages.default` + `languages.others`).
 * The default language is served without a prefix (`/blog`); the others get one (`/es/blog`).
 * The locale is taken from the URL only, never from the browser, so crawlers and people always
 * get the page they asked for; hreflang tags handle discovery.
 */
export type Locale = string

const languages = siteConfig.languages

export const defaultLocale: Locale = languages.default
export const locales: readonly Locale[] = [
  languages.default,
  ...languages.others.filter((l) => l !== languages.default)
]
export const prefixedLocales: readonly Locale[] = locales.filter((l) => l !== defaultLocale)

/** Native names for the locale switcher. Add a row when you add a language that isn't here. */
const LABELS: Record<string, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  pt: 'Português',
  it: 'Italiano',
  nl: 'Nederlands',
  pl: 'Polski',
  ca: 'Català',
  sv: 'Svenska',
  da: 'Dansk',
  ja: '日本語'
}

/** Region used in BCP 47 tags and og:locale when the code has none. */
const REGION: Record<string, string> = {
  en: 'US',
  es: 'ES',
  fr: 'FR',
  de: 'DE',
  pt: 'BR',
  it: 'IT',
  nl: 'NL',
  pl: 'PL',
  ca: 'ES',
  sv: 'SE',
  da: 'DK',
  ja: 'JP'
}

export function isLocale(value: string | undefined): value is Locale {
  return !!value && locales.includes(value)
}

export function localeLabel(locale: Locale): string {
  return LABELS[locale.split('-')[0]] ?? locale
}

/** `en` → `en-US`; `pt-PT` stays as is. For `<html lang>` and JSON-LD `inLanguage`. */
export function localeTag(locale: Locale): string {
  if (locale.includes('-')) return locale
  const region = REGION[locale]
  return region ? `${locale}-${region}` : locale
}

/** `en` → `en_US`, for Open Graph. */
export function ogLocale(locale: Locale): string {
  return localeTag(locale).replace('-', '_')
}

/** `/pricing` in `es` → `/es/pricing`; the default locale keeps the bare path. */
export function localePath(path: string, locale: Locale): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  if (locale === defaultLocale) return normalized
  return normalized === '/' ? `/${locale}` : `/${locale}${normalized}`
}

export function localeFromPathname(pathname: string): Locale {
  for (const locale of prefixedLocales) {
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) return locale
  }
  return defaultLocale
}

/**
 * `/es/blog/x` → `/blog/x`; `/es` → `/`. Also strips the default locale, which only appears in the
 * internal path the proxy rewrites to (`/en/blog` → `/blog`), e.g. in usePathname() while prerendering.
 */
export function stripLocalePrefix(pathname: string): string {
  if (!pathname) return '/'
  const first = pathname.split('/')[1]
  if (first === defaultLocale || prefixedLocales.includes(first))
    return pathname.slice(first.length + 1) || '/'
  return pathname
}

/** Absolute URL of a path in a locale (no trailing slash on the home page). */
export function localeUrl(siteUrl: string, path: string, locale: Locale): string {
  const localized = localePath(path, locale)
  return `${siteUrl}${localized === '/' ? '' : localized}`
}

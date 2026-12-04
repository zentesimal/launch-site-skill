import { type Locale, defaultLocale } from '../lib/i18n.ts'
import en from './en.ts'
import type { PageContent, SiteContent } from './types.ts'

/**
 * Every language's copy. The launch-site skill adds a line here when it adds a language.
 * A missing language falls back to the default one (the content test fails first).
 */
export const contentByLocale: Record<Locale, SiteContent> = {
  en
}

export function getContent(locale: Locale): SiteContent {
  return contentByLocale[locale] ?? contentByLocale[defaultLocale]
}

export function getPage(locale: Locale, path: string): PageContent | undefined {
  return getContent(locale).pages[path]
}

/** Every landing page path ('/', '/pricing', ...), from the default language. */
export function pagePaths(): string[] {
  return Object.keys(getContent(defaultLocale).pages)
}

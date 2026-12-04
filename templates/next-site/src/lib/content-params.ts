import { type Locale, defaultLocale } from './i18n'

/** The language parameters every Sanity query takes. */
export function langParams(locale: Locale, extra: Record<string, string> = {}) {
  return { language: locale, defaultLanguage: defaultLocale, ...extra }
}

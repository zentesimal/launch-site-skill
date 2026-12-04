import { type Locale, defaultLocale } from '../../lib/i18n.ts'
import de from './de.ts'
import en from './en.ts'
import es from './es.ts'
import fr from './fr.ts'
import pt from './pt.ts'
import type { UiMessages } from './types.ts'

/** The site's own strings per language. To add a language, copy en.ts, translate it and add it here. */
export const uiByLanguage: Record<string, UiMessages> = { en, es, fr, de, pt }

export function getUi(locale: Locale): UiMessages {
  return (
    uiByLanguage[locale] ?? uiByLanguage[locale.split('-')[0]] ?? uiByLanguage[defaultLocale] ?? en
  )
}

/** `'{n} min read'` + 4 → `'4 min read'`. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))
}

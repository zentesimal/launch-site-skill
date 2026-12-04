import { type SiteConfig, siteConfig } from '../../siteConfig.ts'

export type { SiteConfig, ThemeTokens } from '../../siteConfig.ts'

/**
 * Everything about the site that isn't copy: identity, languages, sections, routes, Sanity, look.
 * Defaults in site.defaults.json, your changes in site.config.json (the launch-site skill writes it).
 * Copy lives in src/content/<locale>.ts.
 */
function siteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL
  const value = fromEnv
    ? fromEnv.startsWith('http')
      ? fromEnv
      : `https://${fromEnv}`
    : siteConfig.url
  return value.replace(/\/$/, '')
}

export const site: SiteConfig = { ...siteConfig, url: siteUrl() }

/** True when at least one section needs Sanity. */
export const usesSanity =
  site.sections.blog ||
  site.sections.help ||
  site.sections.changelog ||
  site.sections.legal.length > 0

/** The link back to the open-source project in the footer (`credit: false` in site.config.json removes it). */
export const creditUrl =
  'https://github.com/zentesimal/launch-site-skill?utm_source=oss-output&utm_medium=oss&utm_campaign=launch-site-skill'

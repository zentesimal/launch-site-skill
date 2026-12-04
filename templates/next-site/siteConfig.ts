import overrides from './site.config.json' with { type: 'json' }
import defaults from './site.defaults.json' with { type: 'json' }

/**
 * The site's settings: site.defaults.json (every key, shipped with the template; don't edit) merged
 * with site.config.json (only what you changed). Read by the site, the Studio and the scripts.
 * Objects merge key by key; arrays and values replace. Every key is documented in the launch-site
 * skill's references/config.md.
 */
export type ThemeTokens = {
  background: string
  foreground: string
  muted: string
  mutedForeground: string
  border: string
  card: string
  accent: string
  accentForeground: string
  accentSoft: string
  success: string
  successSoft: string
  warning: string
  warningSoft: string
}

export type SiteConfig = {
  name: string
  url: string
  logo: string | null
  legalName: string
  contactEmail: string
  socials: Partial<Record<'x' | 'github' | 'linkedin' | 'youtube', string>>
  languages: { default: string; others: string[] }
  sections: { blog: boolean; help: boolean; changelog: boolean; legal: string[] }
  routes: { blog: string; help: string; changelog: string; legal: string; studio: string }
  sanity: { projectId: string; dataset: string; apiVersion: string }
  /** Where the site is deployed (written by the launch-site skill; the site itself doesn't read it). */
  deploy: { project: string; team: string; domain: string; mode: 'auto' | 'git' | 'cli' }
  look: {
    preset: string
    radius: string
    light: ThemeTokens
    dark: ThemeTokens
    defaultTheme: 'system' | 'light' | 'dark'
    /** Google font names, or "system" for the device's own fonts (no download at build time). */
    fonts: { body: string; heading?: string; code?: string }
  }
  analytics: { provider: 'none' | 'vercel' | 'plausible' | 'ga4'; id: string }
  credit: boolean
}

type Json = Record<string, unknown>
const isObject = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v)

function merge(base: Json, over: Json): Json {
  const out: Json = { ...base }
  for (const [key, value] of Object.entries(over)) {
    out[key] = isObject(value) && isObject(base[key]) ? merge(base[key] as Json, value) : value
  }
  return out
}

export const siteConfig = merge(defaults as Json, overrides as Json) as unknown as SiteConfig

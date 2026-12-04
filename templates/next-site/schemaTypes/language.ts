import { siteConfig as site } from '../siteConfig'

/** The site's languages, from site.config.json. */
export const DEFAULT_LANGUAGE: string = site.languages.default
export const LANGUAGES: string[] = [site.languages.default, ...site.languages.others]

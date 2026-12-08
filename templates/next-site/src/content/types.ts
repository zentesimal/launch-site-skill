/**
 * The shape of the site's copy. One file per language (src/content/<locale>.ts) exports a
 * `SiteContent`; every language must have the same pages and the same section types in the same
 * order (src/content/content.test.ts checks it).
 *
 * A page is a list of sections. The home page is the page with the path '/'. To add a landing
 * page, add an entry to `pages` in every language: it is served at its path with no routing work.
 */

export type Link = { label: string; href: string }

/** Icons the features section can show (lucide names). Add one in src/components/landing/icons.tsx. */
export type IconName =
  | 'sparkles'
  | 'zap'
  | 'shield'
  | 'clock'
  | 'chart'
  | 'users'
  | 'globe'
  | 'message'
  | 'search'
  | 'lock'
  | 'heart'
  | 'rocket'
  | 'layers'
  | 'settings'
  | 'check'
  | 'book'

export type HeroSection = {
  type: 'hero'
  eyebrow?: string
  title: string
  /** Second line of the headline, shown in the accent colour. */
  titleAccent?: string
  subtitle: string
  primaryCta: Link
  secondaryCta?: Link
  /** Small reassurance under the buttons ("Free plan, no card"). */
  note?: string
  /** Optional picture: a path under public/ (for example /hero.png) with its alt text. */
  image?: { src: string; alt: string; width: number; height: number }
}

export type LogosSection = { type: 'logos'; title: string; items: string[] }

export type FeaturesSection = {
  type: 'features'
  id?: string
  eyebrow?: string
  title: string
  subtitle?: string
  items: { icon: IconName; title: string; description: string }[]
}

export type StepsSection = {
  type: 'steps'
  id?: string
  eyebrow?: string
  title: string
  subtitle?: string
  items: { title: string; description: string }[]
}

export type TestimonialsSection = {
  type: 'testimonials'
  title: string
  items: { quote: string; name: string; role?: string }[]
}

export type PricingSection = {
  type: 'pricing'
  id?: string
  eyebrow?: string
  title: string
  subtitle?: string
  plans: {
    name: string
    price: string
    period?: string
    description: string
    features: string[]
    cta: Link
    highlighted?: boolean
    badge?: string
  }[]
}

export type FaqSection = {
  type: 'faq'
  id?: string
  title: string
  items: { question: string; answer: string }[]
}

export type CtaSection = {
  type: 'cta'
  title: string
  subtitle?: string
  button: Link
  secondary?: Link
}

/** Free text with simple Markdown-like paragraphs (blank line = new paragraph). */
export type TextSection = { type: 'text'; id?: string; title?: string; body: string }

export type Section =
  | HeroSection
  | LogosSection
  | FeaturesSection
  | StepsSection
  | TestimonialsSection
  | PricingSection
  | FaqSection
  | CtaSection
  | TextSection

export type PageMeta = { title: string; description: string }

export type PageContent = {
  meta: PageMeta
  sections: Section[]
}

export type SiteContent = {
  /** One line about the product, under the logo in the footer and in llms.txt. */
  tagline: string
  nav: { links: Link[]; cta?: Link }
  footer: { columns: { title: string; links: Link[] }[]; note?: string }
  /** Keyed by path: '/' is the home page, '/pricing' a landing page, and so on. */
  pages: Record<string, PageContent>
  /**
   * Title and description of the blog, help center and changelog index pages, written for this
   * product (search results and share cards show them). Without one, a generic "Blog · Name" is used.
   */
  sectionMeta?: Partial<Record<'blog' | 'help' | 'changelog', PageMeta>>
}

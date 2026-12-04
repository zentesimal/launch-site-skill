/** Every string the site itself shows (not your copy). One file per language; `{n}` is replaced at runtime. */
export type UiMessages = {
  skipToContent: string
  home: string
  menu: string
  close: string
  language: string
  theme: { toggle: string; light: string; dark: string; system: string }
  footer: { rights: string; credit: string }
  blog: {
    title: string
    description: string
    readMore: string
    by: string
    published: string
    updated: string
    minutesRead: string
    empty: string
    related: string
    summary: string
    faq: string
    toc: string
    rss: string
  }
  help: {
    title: string
    description: string
    articles: string
    empty: string
    related: string
    faq: string
    toc: string
    updated: string
  }
  changelog: {
    title: string
    description: string
    empty: string
    kinds: { new: string; improved: string; fixed: string }
  }
  legal: { updated: string }
  notFound: { title: string; body: string; back: string }
  cookies: { message: string; accept: string; decline: string }
  preview: { exit: string }
  /** Labels screen readers announce for navigation landmarks. */
  a11y: { mainNav: string; mobileNav: string; breadcrumb: string }
}

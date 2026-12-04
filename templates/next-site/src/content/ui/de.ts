import type { UiMessages } from './types.ts'

const ui: UiMessages = {
  skipToContent: 'Zum Inhalt springen',
  home: 'Startseite',
  menu: 'Menü',
  close: 'Schließen',
  language: 'Sprache',
  theme: { toggle: 'Design wechseln', light: 'Hell', dark: 'Dunkel', system: 'System' },
  footer: { rights: 'Alle Rechte vorbehalten.', credit: 'Erstellt mit launch-site-skill' },
  blog: {
    title: 'Blog',
    description: 'Artikel, Anleitungen und Neuigkeiten.',
    readMore: 'Weiterlesen',
    by: 'Von',
    published: 'Veröffentlicht',
    updated: 'Aktualisiert',
    minutesRead: '{n} Min. Lesezeit',
    empty: 'Noch keine Beiträge. Schau bald wieder vorbei.',
    related: 'Ähnliche Artikel',
    summary: 'Kurz gesagt',
    faq: 'Häufige Fragen',
    toc: 'Auf dieser Seite',
    rss: 'RSS-Feed'
  },
  help: {
    title: 'Hilfe-Center',
    description: 'Anleitungen und Antworten auf häufige Fragen.',
    articles: '{n} Artikel',
    empty: 'Noch keine Artikel. Schau bald wieder vorbei.',
    related: 'Ähnliche Artikel',
    faq: 'Häufige Fragen',
    toc: 'Auf dieser Seite',
    updated: 'Aktualisiert'
  },
  changelog: {
    title: 'Änderungen',
    description: 'Was neu ist und besser wurde.',
    empty: 'Hier gibt es noch nichts.',
    kinds: { new: 'Neu', improved: 'Verbessert', fixed: 'Behoben' }
  },
  legal: { updated: 'Zuletzt aktualisiert' },
  notFound: {
    title: 'Seite nicht gefunden',
    body: 'Die gesuchte Seite existiert nicht oder wurde verschoben.',
    back: 'Zur Startseite'
  },
  cookies: {
    message: 'Wir verwenden Cookies, um zu verstehen, wie die Website genutzt wird.',
    accept: 'Akzeptieren',
    decline: 'Ablehnen'
  },
  preview: { exit: 'Vorschau beenden' },
  a11y: { mainNav: 'Hauptnavigation', mobileNav: 'Mobiles Menü', breadcrumb: 'Brotkrumen' }
}

export default ui

import type { UiMessages } from './types.ts'

const ui: UiMessages = {
  skipToContent: 'Aller au contenu',
  home: 'Accueil',
  menu: 'Menu',
  close: 'Fermer',
  language: 'Langue',
  theme: { toggle: 'Changer de thème', light: 'Clair', dark: 'Sombre', system: 'Système' },
  footer: { rights: 'Tous droits réservés.', credit: 'Créé avec launch-site-skill' },
  blog: {
    title: 'Blog',
    description: 'Articles, guides et actualités.',
    readMore: 'Lire la suite',
    by: 'Par',
    published: 'Publié le',
    updated: 'Mis à jour le',
    minutesRead: '{n} min de lecture',
    empty: 'Aucun article pour le moment. Revenez bientôt.',
    related: 'Articles liés',
    summary: 'En bref',
    faq: 'Questions fréquentes',
    toc: 'Sur cette page',
    rss: 'Flux RSS'
  },
  help: {
    title: 'Centre d’aide',
    description: 'Guides et réponses aux questions fréquentes.',
    articles: '{n} articles',
    empty: 'Aucun article pour le moment. Revenez bientôt.',
    related: 'Articles liés',
    faq: 'Questions fréquentes',
    toc: 'Sur cette page',
    updated: 'Mis à jour le'
  },
  changelog: {
    title: 'Nouveautés',
    description: 'Ce qui est nouveau et amélioré.',
    empty: 'Rien pour le moment.',
    kinds: { new: 'Nouveau', improved: 'Amélioré', fixed: 'Corrigé' }
  },
  legal: { updated: 'Dernière mise à jour' },
  notFound: {
    title: 'Page introuvable',
    body: 'La page que vous cherchez n’existe pas ou a été déplacée.',
    back: 'Retour à l’accueil'
  },
  cookies: {
    message: 'Nous utilisons des cookies pour comprendre l’utilisation du site.',
    accept: 'Accepter',
    decline: 'Refuser'
  },
  preview: { exit: 'Quitter l’aperçu' },
  a11y: { mainNav: 'Principale', mobileNav: 'Menu mobile', breadcrumb: 'Fil d’Ariane' }
}

export default ui

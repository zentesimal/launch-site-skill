import type { UiMessages } from './types.ts'

const ui: UiMessages = {
  skipToContent: 'Skip to content',
  home: 'Home',
  menu: 'Menu',
  close: 'Close',
  language: 'Language',
  theme: { toggle: 'Change theme', light: 'Light', dark: 'Dark', system: 'System' },
  footer: { rights: 'All rights reserved.', credit: 'Built with launch-site-skill' },
  blog: {
    title: 'Blog',
    description: 'Articles, guides and news.',
    readMore: 'Read more',
    by: 'By',
    published: 'Published',
    updated: 'Updated',
    minutesRead: '{n} min read',
    empty: 'No posts yet. Check back soon.',
    related: 'Related articles',
    summary: 'In short',
    faq: 'Frequently asked questions',
    toc: 'On this page',
    rss: 'RSS feed'
  },
  help: {
    title: 'Help center',
    description: 'Guides and answers to common questions.',
    articles: '{n} articles',
    empty: 'No articles yet. Check back soon.',
    related: 'Related articles',
    faq: 'Frequently asked questions',
    toc: 'On this page',
    updated: 'Updated'
  },
  changelog: {
    title: 'Changelog',
    description: 'What’s new and improved.',
    empty: 'Nothing here yet.',
    kinds: { new: 'New', improved: 'Improved', fixed: 'Fixed' }
  },
  legal: { updated: 'Last updated' },
  notFound: {
    title: 'Page not found',
    body: 'The page you’re looking for doesn’t exist or has moved.',
    back: 'Back to the home page'
  },
  cookies: {
    message: 'We use cookies to understand how the site is used.',
    accept: 'Accept',
    decline: 'Decline'
  },
  preview: { exit: 'Exit preview' },
  a11y: { mainNav: 'Main', mobileNav: 'Mobile menu', breadcrumb: 'Breadcrumb' }
}

export default ui

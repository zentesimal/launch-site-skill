import type { SiteContent } from './types.ts'

/**
 * Placeholder copy. The launch-site skill rewrites this file from your brief.
 * Section links use the locale-neutral path (`/blog`, `#pricing`); the site adds the language prefix.
 */
const content: SiteContent = {
  tagline: 'The short promise of your product, in one line.',
  nav: {
    links: [
      { label: 'Features', href: '/#features' },
      { label: 'Pricing', href: '/#pricing' },
      { label: 'Blog', href: '/blog' },
      { label: 'Help', href: '/help' }
    ],
    cta: { label: 'Get started', href: '/#pricing' }
  },
  footer: {
    columns: [
      {
        title: 'Product',
        links: [
          { label: 'Features', href: '/#features' },
          { label: 'Pricing', href: '/#pricing' },
          { label: 'Changelog', href: '/changelog' }
        ]
      },
      {
        title: 'Resources',
        links: [
          { label: 'Blog', href: '/blog' },
          { label: 'Help center', href: '/help' }
        ]
      },
      {
        title: 'Legal',
        links: [
          { label: 'Privacy', href: '/legal/privacy' },
          { label: 'Terms', href: '/legal/terms' },
          { label: 'Cookies', href: '/legal/cookies' }
        ]
      }
    ]
  },
  sectionMeta: {
    blog: {
      title: 'Blog: guides and news from Your Product',
      description:
        'Practical guides, lessons learned and product news from the Your Product team, written for the people who use it every day.'
    },
    help: {
      title: 'Your Product help center: guides and answers',
      description:
        'Step-by-step guides and answers to common questions about Your Product: getting started, your account, billing and every main feature.'
    },
    changelog: {
      title: 'Your Product changelog: what is new',
      description:
        'Every release of Your Product in one place: new features, improvements and fixes, newest first, so you can see what changed and when.'
    }
  },
  pages: {
    '/': {
      meta: {
        title: 'Your Product: the outcome your customers want',
        description:
          'One or two sentences that say who it is for, what it does and why it is better. Around 150 characters.'
      },
      sections: [
        {
          type: 'hero',
          eyebrow: 'New',
          title: 'The outcome your customers want,',
          titleAccent: 'without the usual pain.',
          subtitle:
            'Say who it is for and what changes for them in one or two sentences. Concrete beats clever.',
          primaryCta: { label: 'Start free', href: '/#pricing' },
          secondaryCta: { label: 'See how it works', href: '/#how-it-works' },
          note: 'Free plan. No credit card.'
        },
        {
          type: 'features',
          id: 'features',
          eyebrow: 'Features',
          title: 'Everything you need, nothing you don’t',
          items: [
            {
              icon: 'zap',
              title: 'Fast',
              description: 'What is fast, and what it saves the customer.'
            },
            {
              icon: 'shield',
              title: 'Safe',
              description: 'Why they can trust it with their data.'
            },
            {
              icon: 'users',
              title: 'For teams',
              description: 'How it works for one person or ten.'
            }
          ]
        },
        {
          type: 'steps',
          id: 'how-it-works',
          eyebrow: 'How it works',
          title: 'Up and running in three steps',
          items: [
            { title: 'Sign up', description: 'One sentence about the first step.' },
            { title: 'Connect', description: 'One sentence about the second step.' },
            { title: 'Done', description: 'One sentence about the result.' }
          ]
        },
        {
          type: 'pricing',
          id: 'pricing',
          eyebrow: 'Pricing',
          title: 'Simple pricing',
          plans: [
            {
              name: 'Free',
              price: '$0',
              period: '/month',
              description: 'For trying it out.',
              features: ['One project', 'Community support'],
              cta: { label: 'Start free', href: '#' }
            },
            {
              name: 'Pro',
              price: '$19',
              period: '/month',
              description: 'For people who use it every day.',
              features: ['Unlimited projects', 'Email support'],
              cta: { label: 'Go Pro', href: '#' },
              highlighted: true,
              badge: 'Popular'
            }
          ]
        },
        {
          type: 'faq',
          id: 'faq',
          title: 'Questions',
          items: [
            { question: 'Who is it for?', answer: 'Answer the question your buyers ask first.' },
            { question: 'Can I cancel any time?', answer: 'Yes. Say how.' }
          ]
        },
        {
          type: 'cta',
          title: 'Ready to try it?',
          subtitle: 'One line that removes the last doubt.',
          button: { label: 'Start free', href: '/#pricing' }
        }
      ]
    }
  }
}

export default content

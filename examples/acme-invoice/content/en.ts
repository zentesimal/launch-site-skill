import type { SiteContent } from './types.ts'

const content: SiteContent = {
  tagline: 'Invoicing for freelancers who hate admin.',
  nav: {
    links: [
      { label: 'Features', href: '/#features' },
      { label: 'Pricing', href: '/#pricing' },
      { label: 'Blog', href: '/blog' },
      { label: 'Help', href: '/help' }
    ],
    cta: { label: 'Start free', href: 'https://app.example.com/signup' }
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
          { label: 'Terms', href: '/legal/terms' }
        ]
      }
    ]
  },
  sectionMeta: {
    blog: {
      title: 'Acme Invoice blog: invoicing tips for freelancers',
      description:
        'Practical advice on invoicing, getting paid on time and keeping admin small, from the team behind Acme Invoice, written for freelancers.'
    },
    help: {
      title: 'Acme Invoice help center: guides and answers',
      description:
        'How to send your first invoice, set up reminders, take card payments and manage your account in Acme Invoice, step by step.'
    },
    changelog: {
      title: 'Acme Invoice changelog: new features and fixes',
      description:
        'Every Acme Invoice release in one place: new features, improvements and fixes for freelancers who invoice, newest first.'
    }
  },
  pages: {
    '/': {
      meta: {
        title: 'Acme Invoice: invoicing for freelancers who hate admin',
        description:
          'Send an invoice in 30 seconds, get paid on time with polite automatic reminders, and hand your accountant one clean export. Free for 3 clients.'
      },
      sections: [
        {
          type: 'hero',
          eyebrow: 'For freelancers',
          title: 'Send the invoice in 30 seconds.',
          titleAccent: 'Get paid without chasing.',
          subtitle:
            'Acme Invoice writes the invoice, reminds late clients politely and tells you when the money lands, so you can get back to the work you’re paid for.',
          primaryCta: { label: 'Start free', href: 'https://app.example.com/signup' },
          secondaryCta: { label: 'See how it works', href: '/#how-it-works' },
          note: 'Free for up to 3 clients. No card needed.'
        },
        {
          type: 'features',
          id: 'features',
          eyebrow: 'Features',
          title: 'The admin, done for you',
          items: [
            {
              icon: 'zap',
              title: 'Invoices in 30 seconds',
              description:
                'Pick a client and a template; amounts, taxes and numbering fill themselves in, in any currency.'
            },
            {
              icon: 'message',
              title: 'Polite reminders',
              description:
                'Late invoices get a friendly nudge on day 3, 10 and 20. You never write the awkward email again.'
            },
            {
              icon: 'check',
              title: 'Paid, automatically',
              description:
                'Connect your bank read-only and invoices are marked paid the moment the transfer arrives.'
            },
            {
              icon: 'layers',
              title: 'Your brand',
              description: 'Your logo, colours and payment details on every invoice and reminder.'
            },
            {
              icon: 'book',
              title: 'Ready for your accountant',
              description:
                'One export per quarter with every invoice, payment and tax line, in the format they ask for.'
            },
            {
              icon: 'lock',
              title: 'Read-only bank access',
              description: 'We can see payments, never move money. Disconnect in one click.'
            }
          ]
        },
        {
          type: 'steps',
          id: 'how-it-works',
          eyebrow: 'How it works',
          title: 'From work done to money in',
          items: [
            {
              title: 'Add a client',
              description: 'Name, email and currency. Import a list if you have one.'
            },
            {
              title: 'Send the invoice',
              description: 'From a template, as a link and a PDF, in under a minute.'
            },
            {
              title: 'Get paid',
              description: 'Reminders go out on their own; you get a note when it’s paid.'
            }
          ]
        },
        {
          type: 'pricing',
          id: 'pricing',
          eyebrow: 'Pricing',
          title: 'Free until you grow',
          plans: [
            {
              name: 'Free',
              price: '$0',
              period: '/month',
              description: 'For your first clients.',
              features: ['Up to 3 clients', 'Unlimited invoices', 'Automatic reminders'],
              cta: { label: 'Start free', href: 'https://app.example.com/signup' }
            },
            {
              name: 'Pro',
              price: '$12',
              period: '/month',
              description: 'For a full client list.',
              features: [
                'Unlimited clients',
                'Bank connection',
                'Your logo and colours',
                'Accountant export'
              ],
              cta: { label: 'Go Pro', href: 'https://app.example.com/signup?plan=pro' },
              highlighted: true,
              badge: 'Most popular'
            }
          ]
        },
        {
          type: 'faq',
          id: 'faq',
          title: 'Questions freelancers ask',
          items: [
            {
              question: 'Is my bank data safe?',
              answer:
                'The connection is read-only: we see incoming payments and nothing else, and we can never move money. You can disconnect at any time.'
            },
            {
              question: 'Can I use my own logo?',
              answer:
                'Yes, on Pro: your logo, colours and payment details appear on every invoice and reminder.'
            },
            {
              question: 'Do you handle VAT?',
              answer:
                'You set the tax rate per client or per line, and the export shows every tax line for your accountant.'
            },
            {
              question: 'Can I cancel any time?',
              answer:
                'Yes. Pro is monthly; cancel from Settings and you keep Pro until the end of the month.'
            },
            {
              question: 'What happens to my data if I leave?',
              answer:
                'Export everything as CSV and PDF first. We delete your account and data 30 days after you close it.'
            }
          ]
        },
        {
          type: 'cta',
          title: 'Your next invoice can take 30 seconds',
          subtitle: 'Free for up to 3 clients. No card needed.',
          button: { label: 'Start free', href: 'https://app.example.com/signup' }
        }
      ]
    }
  }
}

export default content

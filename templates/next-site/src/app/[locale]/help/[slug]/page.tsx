import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Body } from '@/components/content/portable-text'
import { TableOfContents } from '@/components/content/toc'
import { FaqList } from '@/components/landing/sections'
import { Breadcrumbs } from '@/components/site/breadcrumbs'
import { JsonLd } from '@/components/site/json-ld'
import { site } from '@/config/site'
import { getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { defaultLocale, stripLocalePrefix } from '@/lib/i18n'
import { buildMetadata } from '@/lib/metadata'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { imageUrl } from '@/lib/sanity/image'
import { HELP_ARTICLE_QUERY, SLUGS_QUERY } from '@/lib/sanity/queries'
import type { HelpArticle, SlugEntry } from '@/lib/sanity/types'
import { article, breadcrumbs, faqPage } from '@/lib/structured-data'
import { formatDate, headings } from '@/lib/utils'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  if (!site.sections.help) return []
  const slugs = await sanityFetch<SlugEntry[]>(
    {
      query: SLUGS_QUERY,
      params: { type: 'helpArticle', defaultLanguage: defaultLocale },
      tags: ['helpArticle']
    },
    []
  )
  return slugs.map((s) => ({ locale: s.language, slug: s.slug }))
}

async function getArticle(locale: string, slug: string, preview = false) {
  return sanityFetch<HelpArticle | null>(
    {
      query: HELP_ARTICLE_QUERY,
      params: langParams(locale, { slug }),
      tags: ['helpArticle', `helpArticle:${slug}`, 'helpCategory'],
      preview
    },
    null
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const doc = await getArticle(locale, slug)
  if (!doc) return {}
  const ui = getUi(locale)
  const og = imageUrl(doc.ogImage, 1200, 630)
  return buildMetadata(locale, {
    title: doc.seoTitle || `${doc.title} · ${ui.help.title}`,
    description: doc.seoDescription || doc.excerpt || '',
    path: stripLocalePrefix(paths.helpArticle(locale, doc.slug)),
    alternates: doc.translations?.length
      ? Object.fromEntries(
          doc.translations.map((t) => [
            t.language,
            stripLocalePrefix(paths.helpArticle(t.language, t.slug))
          ])
        )
      : undefined,
    image: og ? { url: og, alt: doc.ogImage?.alt } : null,
    kicker: ui.help.title,
    type: 'article',
    publishedTime: doc.publishedAt,
    modifiedTime: doc._updatedAt
  })
}

export default async function HelpArticlePage({ params }: Props) {
  const { locale, slug } = await params
  if (!site.sections.help) notFound()
  const preview = (await draftMode()).isEnabled
  const doc = await getArticle(locale, slug, preview)
  if (!doc) notFound()
  const ui = getUi(locale)
  const path = stripLocalePrefix(paths.helpArticle(locale, doc.slug))
  const toc = headings(doc.body)
  const trail = [
    { name: ui.home, path: '/' },
    { name: ui.help.title, path: `/${site.routes.help}` },
    ...(doc.category
      ? [
          {
            name: doc.category.title,
            path: stripLocalePrefix(paths.helpCategory(locale, doc.category.slug))
          }
        ]
      : []),
    { name: doc.title, path }
  ]

  return (
    <article className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_16rem]">
      <JsonLd
        data={[
          article(locale, {
            type: 'TechArticle',
            title: doc.title,
            description: doc.seoDescription || doc.excerpt || '',
            path,
            published: doc.publishedAt,
            modified: doc._updatedAt
          }),
          breadcrumbs(locale, trail),
          faqPage(locale, doc.faq ?? [])
        ]}
      />
      <div className="min-w-0 max-w-3xl">
        <Breadcrumbs
          label={ui.a11y.breadcrumb}
          items={[
            { label: ui.home, href: paths.home(locale) },
            { label: ui.help.title, href: paths.help(locale) },
            ...(doc.category
              ? [{ label: doc.category.title, href: paths.helpCategory(locale, doc.category.slug) }]
              : []),
            { label: doc.title }
          ]}
        />
        <h1 className="text-4xl font-semibold leading-tight">{doc.title}</h1>
        {doc.excerpt ? <p className="text-muted-foreground mt-4 text-lg">{doc.excerpt}</p> : null}
        <p className="text-muted-foreground mt-4 text-sm">
          {ui.help.updated} {formatDate(doc._updatedAt, locale)}
        </p>
        <div className="mt-10 space-y-10">
          <Body value={doc.body} />
          {doc.faq?.length ? (
            <section>
              <h2 className="mb-6 text-2xl font-semibold">{ui.help.faq}</h2>
              <FaqList items={doc.faq} />
            </section>
          ) : null}
          {doc.relatedArticles?.length ? (
            <section>
              <h2 className="mb-4 text-2xl font-semibold">{ui.help.related}</h2>
              <ul className="space-y-2">
                {doc.relatedArticles.filter(Boolean).map((r) => (
                  <li key={r._id}>
                    <Link
                      href={paths.helpArticle(locale, r.slug)}
                      className="text-accent hover:underline"
                    >
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
      <aside className="hidden lg:block">
        <div className="sticky top-24">
          <TableOfContents title={ui.help.toc} items={toc} />
        </div>
      </aside>
    </article>
  )
}

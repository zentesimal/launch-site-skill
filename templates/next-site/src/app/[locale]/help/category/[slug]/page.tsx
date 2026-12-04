import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/site/breadcrumbs'
import { JsonLd } from '@/components/site/json-ld'
import { site } from '@/config/site'
import { getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { defaultLocale, stripLocalePrefix } from '@/lib/i18n'
import { buildMetadata } from '@/lib/metadata'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { HELP_CATEGORIES_QUERY, SLUGS_QUERY } from '@/lib/sanity/queries'
import type { HelpCategory, SlugEntry } from '@/lib/sanity/types'
import { breadcrumbs, itemList } from '@/lib/structured-data'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  if (!site.sections.help) return []
  const slugs = await sanityFetch<SlugEntry[]>(
    {
      query: SLUGS_QUERY,
      params: { type: 'helpCategory', defaultLanguage: defaultLocale },
      tags: ['helpCategory']
    },
    []
  )
  return slugs.map((s) => ({ locale: s.language, slug: s.slug }))
}

async function getCategory(locale: string, slug: string, preview = false) {
  const all = await sanityFetch<HelpCategory[]>(
    {
      query: HELP_CATEGORIES_QUERY,
      params: langParams(locale),
      tags: ['helpCategory', 'helpArticle'],
      preview
    },
    []
  )
  const category = all.find((c) => c.slug === slug)
  return category ? { category, children: all.filter((c) => c.parent?._id === category._id) } : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const found = await getCategory(locale, slug)
  if (!found) return {}
  const ui = getUi(locale)
  return buildMetadata(locale, {
    title: `${found.category.title} · ${ui.help.title}`,
    description:
      found.category.articles
        .map((a) => a.title)
        .slice(0, 4)
        .join(' · ') || ui.help.description,
    path: stripLocalePrefix(paths.helpCategory(locale, slug)),
    kicker: ui.help.title
  })
}

export default async function HelpCategoryPage({ params }: Props) {
  const { locale, slug } = await params
  if (!site.sections.help) notFound()
  const preview = (await draftMode()).isEnabled
  const found = await getCategory(locale, slug, preview)
  if (!found) notFound()
  const { category, children } = found
  const ui = getUi(locale)
  const path = stripLocalePrefix(paths.helpCategory(locale, slug))

  return (
    <section className="container-page max-w-3xl py-12">
      <JsonLd
        data={[
          breadcrumbs(locale, [
            { name: ui.home, path: '/' },
            { name: ui.help.title, path: `/${site.routes.help}` },
            { name: category.title, path }
          ]),
          itemList(
            locale,
            category.title,
            category.articles.map((a) => ({
              name: a.title,
              path: stripLocalePrefix(paths.helpArticle(locale, a.slug))
            }))
          )
        ]}
      />
      <Breadcrumbs
        label={ui.a11y.breadcrumb}
        items={[
          { label: ui.home, href: paths.home(locale) },
          { label: ui.help.title, href: paths.help(locale) },
          { label: category.title }
        ]}
      />
      <h1 className="text-4xl font-semibold">{category.title}</h1>
      <ul className="bg-card mt-8 divide-y rounded-2xl border">
        {category.articles.map((a) => (
          <li key={a._id} className="p-5">
            <Link
              href={paths.helpArticle(locale, a.slug)}
              className="hover:text-accent font-medium"
            >
              {a.title}
            </Link>
            {a.excerpt ? <p className="text-muted-foreground mt-1 text-sm">{a.excerpt}</p> : null}
          </li>
        ))}
      </ul>
      {children.length ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {children.map((child) => (
            <li key={child._id}>
              <Link
                href={paths.helpCategory(locale, child.slug)}
                className="bg-card hover:bg-muted block rounded-xl border p-4"
              >
                {child.title}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

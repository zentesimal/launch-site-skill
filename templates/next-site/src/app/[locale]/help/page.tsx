import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EmptyState } from '@/components/site/empty-state'
import { JsonLd } from '@/components/site/json-ld'
import { site } from '@/config/site'
import { getContent } from '@/content'
import { format, getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { stripLocalePrefix } from '@/lib/i18n'
import { buildMetadata } from '@/lib/metadata'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { HELP_CATEGORIES_QUERY } from '@/lib/sanity/queries'
import type { HelpCategory } from '@/lib/sanity/types'
import { itemList } from '@/lib/structured-data'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const ui = getUi(locale)
  const sectionMeta = getContent(locale).sectionMeta?.help
  return buildMetadata(locale, {
    title: sectionMeta?.title ?? `${ui.help.title} · ${site.name}`,
    description: sectionMeta?.description ?? ui.help.description,
    path: `/${site.routes.help}`,
    kicker: ui.help.title
  })
}

export default async function HelpIndex({ params }: Props) {
  const { locale } = await params
  if (!site.sections.help) notFound()
  const ui = getUi(locale)
  const preview = (await draftMode()).isEnabled
  const categories = await sanityFetch<HelpCategory[]>(
    {
      query: HELP_CATEGORIES_QUERY,
      params: langParams(locale),
      tags: ['helpCategory', 'helpArticle'],
      preview
    },
    []
  )
  const top = categories.filter((c) => !c.parent && c.articles.length)

  return (
    <section className="container-page py-16">
      <JsonLd
        data={itemList(
          locale,
          ui.help.title,
          top.map((c) => ({
            name: c.title,
            path: stripLocalePrefix(paths.helpCategory(locale, c.slug))
          }))
        )}
      />
      <header className="mx-auto mb-12 max-w-2xl text-center">
        <h1 className="text-4xl font-semibold">{ui.help.title}</h1>
        <p className="text-muted-foreground mt-3 text-lg">{ui.help.description}</p>
      </header>
      {top.length ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {top.map((category) => (
            <li key={category._id} className="bg-card flex flex-col rounded-2xl border p-6">
              <h2 className="text-lg font-semibold">
                <Link
                  href={paths.helpCategory(locale, category.slug)}
                  className="hover:text-accent"
                >
                  {category.title}
                </Link>
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                {format(ui.help.articles, { n: category.articles.length })}
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {category.articles.slice(0, 5).map((a) => (
                  <li key={a._id}>
                    <Link
                      href={paths.helpArticle(locale, a.slug)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {a.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState message={ui.help.empty} />
      )}
    </section>
  )
}

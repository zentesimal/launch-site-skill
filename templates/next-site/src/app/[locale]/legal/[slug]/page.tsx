import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { Body } from '@/components/content/portable-text'
import { site } from '@/config/site'
import { getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { locales, stripLocalePrefix } from '@/lib/i18n'
import { buildMetadata } from '@/lib/metadata'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { LEGAL_QUERY } from '@/lib/sanity/queries'
import type { LegalPage } from '@/lib/sanity/types'
import { formatDate } from '@/lib/utils'

type Props = { params: Promise<{ locale: string; slug: string }> }

/** One page per slug in `sections.legal` (site.config.json), each a legalPage document in Sanity. */
export function generateStaticParams() {
  return locales.flatMap((locale) => site.sections.legal.map((slug) => ({ locale, slug })))
}

async function getLegal(locale: string, slug: string, preview = false) {
  return sanityFetch<LegalPage | null>(
    {
      query: LEGAL_QUERY,
      params: langParams(locale, { slug }),
      tags: ['legalPage', `legalPage:${slug}`],
      preview
    },
    null
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const doc = await getLegal(locale, slug)
  if (!doc) return {}
  return buildMetadata(locale, {
    title: `${doc.title} · ${site.name}`,
    description: doc.seoDescription || doc.title,
    path: stripLocalePrefix(paths.legal(locale, slug)),
    alternates: doc.translations?.length
      ? Object.fromEntries(
          doc.translations.map((t) => [
            t.language,
            stripLocalePrefix(paths.legal(t.language, t.slug))
          ])
        )
      : undefined
  })
}

export default async function LegalPageView({ params }: Props) {
  const { locale, slug } = await params
  if (!site.sections.legal.length) notFound()
  const preview = (await draftMode()).isEnabled
  const doc = await getLegal(locale, slug, preview)
  if (!doc) notFound()
  const ui = getUi(locale)
  return (
    <article className="container-page max-w-3xl py-16">
      <h1 className="text-4xl font-semibold">{doc.title}</h1>
      <p className="text-muted-foreground mt-3 text-sm">
        {ui.legal.updated} {formatDate(doc.updatedAt || doc._updatedAt, locale)}
      </p>
      <div className="mt-10">
        <Body value={doc.body} />
      </div>
    </article>
  )
}

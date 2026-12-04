import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Sections } from '@/components/landing/sections'
import { JsonLd } from '@/components/site/json-ld'
import { getPage, pagePaths } from '@/content'
import type { FaqSection } from '@/content/types'
import { getUi } from '@/content/ui'
import { locales } from '@/lib/i18n'
import { buildMetadata } from '@/lib/metadata'
import { breadcrumbs, faqPage } from '@/lib/structured-data'

/**
 * Landing pages from the copy: every path in `pages` (src/content/<locale>.ts) other than '/'.
 * Anything else under the site is a 404.
 */
type Props = { params: Promise<{ locale: string; slug: string[] }> }

const pathOf = (slug: string[]) => `/${slug.join('/')}`

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    pagePaths()
      .filter((path) => path !== '/')
      .map((path) => ({ locale, slug: path.slice(1).split('/') }))
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const page = getPage(locale, pathOf(slug))
  if (!page) return {}
  return buildMetadata(locale, { ...page.meta, path: pathOf(slug) })
}

export default async function LandingPage({ params }: Props) {
  const { locale, slug } = await params
  const path = pathOf(slug)
  const page = getPage(locale, path)
  if (!page) notFound()
  const faq = page.sections.find((s): s is FaqSection => s.type === 'faq')
  const ui = getUi(locale)

  return (
    <>
      <JsonLd
        data={[
          breadcrumbs(locale, [
            { name: ui.home, path: '/' },
            { name: page.meta.title, path }
          ]),
          faq ? faqPage(locale, faq.items) : null
        ]}
      />
      <Sections sections={page.sections} locale={locale} />
    </>
  )
}

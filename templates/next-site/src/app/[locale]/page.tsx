import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Sections } from '@/components/landing/sections'
import { JsonLd } from '@/components/site/json-ld'
import { getPage } from '@/content'
import type { FaqSection } from '@/content/types'
import { buildMetadata } from '@/lib/metadata'
import { faqPage, organization, website } from '@/lib/structured-data'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const page = getPage(locale, '/')
  if (!page) return {}
  return buildMetadata(locale, { ...page.meta, path: '/' })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  const page = getPage(locale, '/')
  if (!page) notFound()
  const faq = page.sections.find((s): s is FaqSection => s.type === 'faq')

  return (
    <>
      <JsonLd
        data={[
          organization(),
          website(locale, page.meta.description),
          faq ? faqPage(locale, faq.items) : null
        ]}
      />
      <Sections sections={page.sections} locale={locale} />
    </>
  )
}

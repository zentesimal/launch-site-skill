import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { PostCard } from '@/components/content/post-card'
import { EmptyState } from '@/components/site/empty-state'
import { JsonLd } from '@/components/site/json-ld'
import { site } from '@/config/site'
import { getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { buildMetadata } from '@/lib/metadata'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { POSTS_QUERY } from '@/lib/sanity/queries'
import type { PostSummary } from '@/lib/sanity/types'
import { itemList } from '@/lib/structured-data'
import { stripLocalePrefix } from '@/lib/i18n'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const ui = getUi(locale)
  const meta = buildMetadata(locale, {
    title: `${ui.blog.title} · ${site.name}`,
    description: ui.blog.description,
    path: `/${site.routes.blog}`,
    kicker: ui.blog.title
  })
  return { ...meta, alternates: { ...meta.alternates, types: { 'application/rss+xml': paths.rss(locale) } } }
}

export default async function BlogIndex({ params }: Props) {
  const { locale } = await params
  if (!site.sections.blog) notFound()
  const ui = getUi(locale)
  const preview = (await draftMode()).isEnabled
  const posts = await sanityFetch<PostSummary[]>(
    { query: POSTS_QUERY, params: langParams(locale), tags: ['post', 'author'], preview },
    []
  )

  return (
    <section className="container-page py-16">
      <JsonLd
        data={itemList(
          locale,
          ui.blog.title,
          posts.map((p) => ({ name: p.title, path: stripLocalePrefix(paths.post(locale, p.slug)) }))
        )}
      />
      <header className="mb-12 max-w-2xl">
        <h1 className="text-4xl font-semibold">{ui.blog.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{ui.blog.description}</p>
      </header>
      {posts.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} locale={locale} />
          ))}
        </div>
      ) : (
        <EmptyState message={ui.blog.empty} />
      )}
    </section>
  )
}

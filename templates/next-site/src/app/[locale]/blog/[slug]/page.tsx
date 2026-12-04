import type { Metadata } from 'next'
import Image from 'next/image'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { Body } from '@/components/content/portable-text'
import { PostCard } from '@/components/content/post-card'
import { TableOfContents } from '@/components/content/toc'
import { FaqList } from '@/components/landing/sections'
import { Breadcrumbs } from '@/components/site/breadcrumbs'
import { JsonLd } from '@/components/site/json-ld'
import { site } from '@/config/site'
import { format, getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { defaultLocale, stripLocalePrefix } from '@/lib/i18n'
import { buildMetadata } from '@/lib/metadata'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { imageUrl } from '@/lib/sanity/image'
import { POST_QUERY, SLUGS_QUERY } from '@/lib/sanity/queries'
import type { Post, SlugEntry } from '@/lib/sanity/types'
import { article, breadcrumbs, faqPage } from '@/lib/structured-data'
import { formatDate, headings, readingMinutes } from '@/lib/utils'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  if (!site.sections.blog) return []
  const slugs = await sanityFetch<SlugEntry[]>(
    { query: SLUGS_QUERY, params: { type: 'post', defaultLanguage: defaultLocale }, tags: ['post'] },
    []
  )
  return slugs.map((s) => ({ locale: s.language, slug: s.slug }))
}

async function getPost(locale: string, slug: string, preview = false) {
  return sanityFetch<Post | null>(
    { query: POST_QUERY, params: langParams(locale, { slug }), tags: ['post', `post:${slug}`, 'author'], preview },
    null
  )
}

/** Translated slugs → hreflang alternates. */
function alternatesOf(post: Post) {
  if (!post.translations?.length) return undefined
  return Object.fromEntries(
    post.translations.map((t) => [t.language, stripLocalePrefix(paths.post(t.language, t.slug))])
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const post = await getPost(locale, slug)
  if (!post) return {}
  const ui = getUi(locale)
  const og = post.ogImage ?? post.coverImage
  const ogUrl = imageUrl(og, 1200, 630)
  return buildMetadata(locale, {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || '',
    path: stripLocalePrefix(paths.post(locale, post.slug)),
    alternates: alternatesOf(post),
    image: ogUrl ? { url: ogUrl, alt: og?.alt } : null,
    kicker: ui.blog.title,
    type: 'article',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt || post._updatedAt
  })
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await params
  if (!site.sections.blog) notFound()
  const preview = (await draftMode()).isEnabled
  const post = await getPost(locale, slug, preview)
  if (!post) notFound()
  const ui = getUi(locale)
  const cover = imageUrl(post.coverImage, 1600, 900)
  const toc = headings(post.body)
  const path = stripLocalePrefix(paths.post(locale, post.slug))
  const modified = post.updatedAt || post._updatedAt

  return (
    <article className="container-page py-12">
      <JsonLd
        data={[
          article(locale, {
            type: 'BlogPosting',
            title: post.title,
            description: post.seoDescription || post.excerpt || '',
            path,
            image: cover,
            published: post.publishedAt,
            modified,
            author: post.author
          }),
          breadcrumbs(locale, [
            { name: ui.home, path: '/' },
            { name: ui.blog.title, path: `/${site.routes.blog}` },
            { name: post.title, path }
          ]),
          faqPage(locale, post.faq ?? [])
        ]}
      />
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs
          label={ui.a11y.breadcrumb}
          items={[
            { label: ui.home, href: paths.home(locale) },
            { label: ui.blog.title, href: paths.blog(locale) },
            { label: post.title }
          ]}
        />
        <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">{post.title}</h1>
        {post.excerpt ? <p className="mt-4 text-xl text-muted-foreground">{post.excerpt}</p> : null}
        <p className="mt-6 text-sm text-muted-foreground">
          {[
            post.author?.name ? `${ui.blog.by} ${post.author.name}` : null,
            post.publishedAt ? `${ui.blog.published} ${formatDate(post.publishedAt, locale)}` : null,
            post.updatedAt ? `${ui.blog.updated} ${formatDate(post.updatedAt, locale)}` : null,
            format(ui.blog.minutesRead, { n: readingMinutes(post.body) })
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>

      {cover ? (
        <Image
          src={cover}
          alt={post.coverImage?.alt ?? ''}
          width={1600}
          height={900}
          priority
          className="mx-auto mt-10 aspect-video w-full max-w-5xl rounded-2xl border object-cover"
        />
      ) : null}

      <div className="mx-auto mt-12 max-w-3xl space-y-10">
        {post.quickSummary?.length ? (
          <aside className="rounded-2xl border bg-accent-soft p-6">
            <h2 className="mb-3 font-sans text-sm font-semibold uppercase tracking-wider">{ui.blog.summary}</h2>
            <ul className="list-disc space-y-1.5 pl-5">
              {post.quickSummary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </aside>
        ) : null}
        <TableOfContents title={ui.blog.toc} items={toc} />
        <Body value={post.body} />
        {post.faq?.length ? (
          <section>
            <h2 className="mb-6 text-2xl font-semibold">{ui.blog.faq}</h2>
            <FaqList items={post.faq} />
          </section>
        ) : null}
      </div>

      {post.relatedArticles?.length ? (
        <section className="mx-auto mt-20 max-w-5xl">
          <h2 className="mb-6 text-2xl font-semibold">{ui.blog.related}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {post.relatedArticles.filter(Boolean).map((related) => (
              <PostCard key={related._id} post={related} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  )
}

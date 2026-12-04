import { site } from '@/config/site'
import { getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { isLocale, localeTag, localeUrl, locales, stripLocalePrefix } from '@/lib/i18n'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { POSTS_QUERY } from '@/lib/sanity/queries'
import type { PostSummary } from '@/lib/sanity/types'

export const revalidate = 3600

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!site.sections.blog || !isLocale(locale)) return new Response('Not found', { status: 404 })
  const ui = getUi(locale)
  const posts = await sanityFetch<PostSummary[]>(
    { query: POSTS_QUERY, params: langParams(locale), tags: ['post', 'author'] },
    []
  )
  const blogUrl = localeUrl(site.url, `/${site.routes.blog}`, locale)
  const items = posts
    .map((post) => {
      const url = localeUrl(site.url, stripLocalePrefix(paths.post(locale, post.slug)), locale)
      return `<item><title>${escape(post.title)}</title><link>${url}</link><guid>${url}</guid>${
        post.publishedAt ? `<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>` : ''
      }${post.excerpt ? `<description>${escape(post.excerpt)}</description>` : ''}</item>`
    })
    .join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(
    `${ui.blog.title} · ${site.name}`
  )}</title><link>${blogUrl}</link><description>${escape(ui.blog.description)}</description><language>${localeTag(
    locale
  )}</language><atom:link href="${localeUrl(site.url, stripLocalePrefix(paths.rss(locale)), locale)}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}

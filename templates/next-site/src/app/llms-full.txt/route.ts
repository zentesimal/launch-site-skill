import { site } from '@/config/site'
import { getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { defaultLocale, localeUrl, stripLocalePrefix } from '@/lib/i18n'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { FULL_TEXT_QUERY } from '@/lib/sanity/queries'

/** Static, refreshed by the Sanity webhook (tags) or hourly. */
export const revalidate = 3600

type Doc = { title: string; slug: string; excerpt?: string; text?: string }

/** Every published help article and post as plain text, for AI assistants. */
export async function GET() {
  const locale = defaultLocale
  const ui = getUi(locale)
  const data = await sanityFetch<{ posts: Doc[]; help: Doc[] }>(
    { query: FULL_TEXT_QUERY, params: langParams(locale), tags: ['post', 'helpArticle', 'llms'] },
    { posts: [], help: [] }
  )
  const block = (doc: Doc, path: string) =>
    [
      `## ${doc.title}`,
      '',
      `URL: ${localeUrl(site.url, stripLocalePrefix(path), locale)}`,
      '',
      doc.excerpt ?? '',
      '',
      doc.text ?? ''
    ]
      .join('\n')
      .trim()
  const parts = [`# ${site.name}`]
  if (site.sections.help && data.help.length)
    parts.push(
      `# ${ui.help.title}`,
      ...data.help.map((d) => block(d, paths.helpArticle(locale, d.slug)))
    )
  if (site.sections.blog && data.posts.length)
    parts.push(`# ${ui.blog.title}`, ...data.posts.map((d) => block(d, paths.post(locale, d.slug))))
  return new Response(parts.join('\n\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  })
}

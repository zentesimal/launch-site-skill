import { site } from '@/config/site'
import { getContent, pagePaths } from '@/content'
import { getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { defaultLocale, localeUrl, stripLocalePrefix } from '@/lib/i18n'
import { paths } from '@/lib/routes'
import { sanityFetch } from '@/lib/sanity/fetch'
import { FULL_TEXT_QUERY } from '@/lib/sanity/queries'

/** Static, refreshed by the Sanity webhook (tags) or hourly. */
export const revalidate = 3600

type FullText = {
  posts: { title: string; slug: string; excerpt?: string }[]
  help: { title: string; slug: string; excerpt?: string }[]
}

/** A map of the site for AI assistants (https://llmstxt.org), in the default language. */
export async function GET() {
  const locale = defaultLocale
  const content = getContent(locale)
  const ui = getUi(locale)
  const data = await sanityFetch<FullText>(
    { query: FULL_TEXT_QUERY, params: langParams(locale), tags: ['post', 'helpArticle', 'llms'] },
    { posts: [], help: [] }
  )
  const url = (path: string) => localeUrl(site.url, stripLocalePrefix(path), locale)
  const line = (title: string, href: string, note?: string) =>
    `- [${title}](${href})${note ? `: ${note}` : ''}`

  const lines = [`# ${site.name}`, '', `> ${content.tagline}`, '', '## Pages', '']
  for (const path of pagePaths()) {
    const page = content.pages[path]
    lines.push(line(page.meta.title, localeUrl(site.url, path, locale), page.meta.description))
  }
  if (site.sections.help && data.help.length) {
    lines.push('', `## ${ui.help.title}`, '')
    for (const a of data.help)
      lines.push(line(a.title, url(paths.helpArticle(locale, a.slug)), a.excerpt))
  }
  if (site.sections.blog && data.posts.length) {
    lines.push('', `## ${ui.blog.title}`, '')
    for (const p of data.posts)
      lines.push(line(p.title, url(paths.post(locale, p.slug)), p.excerpt))
  }
  lines.push(
    '',
    '## Optional',
    '',
    line('Full text', `${site.url}/llms-full.txt`, 'every article in one file')
  )
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  })
}

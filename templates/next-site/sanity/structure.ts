import type { StructureResolver } from 'sanity/structure'
import { siteConfig as site } from '../siteConfig'

/** The Studio menu: one entry per section that is on in site.config.json. */
export const structure: StructureResolver = (S) => {
  const { sections } = site
  const items = [
    ...(sections.blog
      ? [
          S.listItem()
            .title('Blog')
            .child(
              S.list()
                .title('Blog')
                .items([
                  S.documentTypeListItem('post').title('Posts'),
                  S.documentTypeListItem('author').title('Authors'),
                  S.documentTypeListItem('topic').title('Topics')
                ])
            )
        ]
      : []),
    ...(sections.help
      ? [
          S.listItem()
            .title('Help center')
            .child(
              S.list()
                .title('Help center')
                .items([
                  S.documentTypeListItem('helpArticle').title('Articles'),
                  S.documentTypeListItem('helpCategory').title('Categories')
                ])
            )
        ]
      : []),
    ...(sections.changelog ? [S.documentTypeListItem('changelogEntry').title('Changelog')] : []),
    ...(sections.legal.length ? [S.documentTypeListItem('legalPage').title('Legal pages')] : []),
    S.divider(),
    S.documentTypeListItem('redirect').title('Redirects')
  ]
  return S.list().title('Content').items(items)
}

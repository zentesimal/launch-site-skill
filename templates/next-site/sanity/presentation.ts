import { type PresentationPluginOptions, defineLocations } from 'sanity/presentation'
import { siteConfig as site } from '../siteConfig'

const prefix = (language?: string) =>
  !language || language === site.languages.default ? '' : `/${language}`

type Doc = { title?: string; slug?: string; language?: string } | null

/** Where each document appears on the site, for the Presentation tool. */
export const resolve: PresentationPluginOptions['resolve'] = {
  locations: {
    post: defineLocations({
      select: { title: 'title', slug: 'slug.current', language: 'language' },
      resolve: (doc: Doc) => ({
        locations: [
          {
            title: doc?.title || 'Untitled',
            href: `${prefix(doc?.language)}/${site.routes.blog}/${doc?.slug}`
          },
          { title: 'Blog', href: `${prefix(doc?.language)}/${site.routes.blog}` }
        ]
      })
    }),
    helpArticle: defineLocations({
      select: { title: 'title', slug: 'slug.current', language: 'language' },
      resolve: (doc: Doc) => ({
        locations: [
          {
            title: doc?.title || 'Untitled',
            href: `${prefix(doc?.language)}/${site.routes.help}/${doc?.slug}`
          },
          { title: 'Help center', href: `${prefix(doc?.language)}/${site.routes.help}` }
        ]
      })
    }),
    helpCategory: defineLocations({
      select: { title: 'title', slug: 'slug.current', language: 'language' },
      resolve: (doc: Doc) => ({
        locations: [
          {
            title: doc?.title || 'Untitled',
            href: `${prefix(doc?.language)}/${site.routes.help}/category/${doc?.slug}`
          }
        ]
      })
    }),
    changelogEntry: defineLocations({
      select: { title: 'title', slug: 'slug.current', language: 'language' },
      resolve: (doc: Doc) => ({
        locations: [
          {
            title: doc?.title || 'Untitled',
            href: `${prefix(doc?.language)}/${site.routes.changelog}#${doc?.slug}`
          }
        ]
      })
    }),
    legalPage: defineLocations({
      select: { title: 'title', slug: 'slug.current', language: 'language' },
      resolve: (doc: Doc) => ({
        locations: [
          {
            title: doc?.title || 'Untitled',
            href: `${prefix(doc?.language)}/${site.routes.legal}/${doc?.slug}`
          }
        ]
      })
    })
  }
}

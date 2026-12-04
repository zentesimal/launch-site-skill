import { defineQuery } from 'next-sanity'

/*
 * GROQ for every section. All take $language. Field names match the schema in schemaTypes/, which
 * is the schema the open-source blog and help-center skills publish into.
 */

/** Documents without a language count as the default language (pass $defaultLanguage). */
const LANG = `coalesce(language, $defaultLanguage) == $language`

const TRANSLATIONS = `"translations": *[_type == "translation.metadata" && references(^._id)][0].translations[]{
  "language": value->language, "slug": value->slug.current
}[defined(slug)]`

const POST_CARD = `_id, title, "slug": slug.current, excerpt, publishedAt, coverImage, "author": author->{name}`

export const POSTS_QUERY =
  defineQuery(`*[_type == "post" && ${LANG} && defined(slug.current) && defined(publishedAt)]
  | order(publishedAt desc) [0...200] { ${POST_CARD} }`)

export const POST_QUERY = defineQuery(`*[_type == "post" && ${LANG} && slug.current == $slug][0]{
  ${POST_CARD}, language, seoTitle, seoDescription, ogImage, updatedAt, _updatedAt,
  "author": author->{name, url, sameAs},
  body, quickSummary, faq,
  "relatedArticles": relatedArticles[]->{ ${POST_CARD} },
  ${TRANSLATIONS}
}`)

export const HELP_CATEGORIES_QUERY =
  defineQuery(`*[_type == "helpCategory" && ${LANG}] | order(order asc, title asc){
  _id, title, "slug": slug.current, order, parent,
  "articles": *[_type == "helpArticle" && references(^._id) && ${LANG} && defined(slug.current)]
    | order(order asc, title asc){ _id, title, "slug": slug.current, excerpt }
}`)

export const HELP_ARTICLE_QUERY =
  defineQuery(`*[_type == "helpArticle" && ${LANG} && slug.current == $slug][0]{
  _id, title, "slug": slug.current, language, excerpt, seoTitle, seoDescription, ogImage, publishedAt, _updatedAt,
  body, faq,
  "category": category->{title, "slug": slug.current},
  "relatedArticles": relatedArticles[]->{_id, title, "slug": slug.current, excerpt},
  ${TRANSLATIONS}
}`)

export const CHANGELOG_QUERY = defineQuery(`*[_type == "changelogEntry" && ${LANG} && defined(date)]
  | order(date desc) [0...200]{ _id, title, "slug": slug.current, date, version, kind, summary, body }`)

export const LEGAL_QUERY =
  defineQuery(`*[_type == "legalPage" && ${LANG} && slug.current == $slug][0]{
  _id, title, "slug": slug.current, seoDescription, updatedAt, _updatedAt, body, ${TRANSLATIONS}
}`)

/** Slugs for static generation and the sitemap. */
export const SLUGS_QUERY =
  defineQuery(`*[_type == $type && defined(slug.current) && !(_id in path("drafts.**"))]{
  "slug": slug.current, "language": coalesce(language, $defaultLanguage), _updatedAt
}`)

export const REDIRECTS_QUERY =
  defineQuery(`*[_type == "redirect" && defined(fromPath) && defined(toPath)]{
  fromPath, toPath, permanent
}`)

/** For llms-full.txt: every published post and help article with its plain text. */
export const FULL_TEXT_QUERY = defineQuery(`{
  "posts": *[_type == "post" && ${LANG} && defined(slug.current) && defined(publishedAt)] | order(publishedAt desc){
    title, "slug": slug.current, excerpt, "text": pt::text(body)
  },
  "help": *[_type == "helpArticle" && ${LANG} && defined(slug.current)] | order(order asc){
    title, "slug": slug.current, excerpt, "text": pt::text(body)
  }
}`)

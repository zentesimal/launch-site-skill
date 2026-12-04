import type { PortableTextBlock } from 'next-sanity'
import type { SanityImage } from './image'

export type Translation = { language: string; slug: string }
export type FaqItem = { _key?: string; question: string; answer: string }

export type PostSummary = {
  _id: string
  title: string
  slug: string
  excerpt?: string
  publishedAt?: string
  coverImage?: SanityImage & { alt?: string }
  author?: { name: string }
}

export type Post = PostSummary & {
  language: string
  seoTitle?: string
  seoDescription?: string
  ogImage?: SanityImage & { alt?: string }
  updatedAt?: string
  _updatedAt: string
  author?: { name: string; url?: string; sameAs?: string[] }
  body?: PortableTextBlock[]
  quickSummary?: string[]
  faq?: FaqItem[]
  relatedArticles?: PostSummary[]
  translations?: Translation[]
}

export type HelpCategory = {
  _id: string
  title: string
  slug: string
  order?: number
  parent?: { _id: string } | null
  articles: { _id: string; title: string; slug: string; excerpt?: string }[]
}

export type HelpArticle = {
  _id: string
  title: string
  slug: string
  language: string
  excerpt?: string
  seoTitle?: string
  seoDescription?: string
  ogImage?: SanityImage & { alt?: string }
  publishedAt?: string
  _updatedAt: string
  body?: PortableTextBlock[]
  faq?: FaqItem[]
  category?: { title: string; slug: string }
  relatedArticles?: { _id: string; title: string; slug: string; excerpt?: string }[]
  translations?: Translation[]
}

export type ChangelogEntry = {
  _id: string
  title: string
  slug: string
  date: string
  version?: string
  kind?: 'new' | 'improved' | 'fixed'
  summary?: string
  body?: PortableTextBlock[]
}

export type LegalPage = {
  _id: string
  title: string
  slug: string
  seoDescription?: string
  updatedAt?: string
  _updatedAt: string
  body?: PortableTextBlock[]
  translations?: Translation[]
}

export type SlugEntry = { slug: string; language: string; _updatedAt: string }

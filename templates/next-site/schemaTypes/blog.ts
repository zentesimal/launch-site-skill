import { defineArrayMember, defineField, defineType } from 'sanity'
import { DEFAULT_LANGUAGE, LANGUAGES } from './language'

/*
 * The blog. Field names are the ones the open-source SEO blog skill writes by default, so it
 * publishes here with no field mapping. The body blocks callout, quote and table (with row and
 * cell) are shared with the help center and defined in helpCenter.ts.
 */

const linkAnnotation = {
  name: 'link',
  type: 'object',
  title: 'Link',
  fields: [
    defineField({
      name: 'href',
      title: 'URL',
      type: 'url',
      validation: (rule) =>
        rule.required().uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] })
    })
  ]
}

/** What a post body can hold: headings, paragraphs, lists, links, images, and the blocks below. */
export const articleBodyMembers = [
  defineArrayMember({
    type: 'block',
    styles: [
      { title: 'Normal', value: 'normal' },
      { title: 'Heading 2', value: 'h2' },
      { title: 'Heading 3', value: 'h3' }
    ],
    lists: [
      { title: 'Bullet', value: 'bullet' },
      { title: 'Numbered', value: 'number' }
    ],
    marks: {
      decorators: [
        { title: 'Strong', value: 'strong' },
        { title: 'Emphasis', value: 'em' }
      ],
      annotations: [linkAnnotation]
    }
  }),
  defineArrayMember({
    type: 'image',
    options: { hotspot: true },
    fields: [
      defineField({
        name: 'alt',
        title: 'Alt text',
        type: 'string',
        validation: (rule) => rule.required()
      })
    ]
  }),
  defineArrayMember({ type: 'quote' }),
  defineArrayMember({ type: 'callout' }),
  defineArrayMember({ type: 'cta' }),
  defineArrayMember({ type: 'embed' }),
  defineArrayMember({ type: 'table' })
]

export const cta = defineType({
  name: 'cta',
  title: 'Call to action',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'href',
      title: 'URL',
      type: 'url',
      validation: (rule) =>
        rule.required().uri({ allowRelative: true, scheme: ['http', 'https', 'mailto'] })
    })
  ],
  preview: { select: { title: 'label', subtitle: 'href' } }
})

export const embed = defineType({
  name: 'embed',
  title: 'Embed',
  description: 'A YouTube link plays in the page; any other link shows as a link.',
  type: 'object',
  fields: [
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] })
    }),
    defineField({ name: 'title', title: 'Title', type: 'string' })
  ],
  preview: { select: { title: 'title', subtitle: 'url' } }
})

export const author = defineType({
  name: 'author',
  title: 'Author',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({ name: 'url', title: 'Profile URL', type: 'url' }),
    defineField({
      name: 'sameAs',
      title: 'Same as',
      description: 'LinkedIn, X or other profile URLs, used as sameAs in the structured data.',
      type: 'array',
      of: [{ type: 'url' }]
    })
  ],
  preview: { select: { title: 'name' } }
})

export const topic = defineType({
  name: 'topic',
  title: 'Topic',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required()
    })
  ],
  preview: { select: { title: 'title', subtitle: 'slug.current' } }
})

export const post = defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO' }
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: {
        source: 'title',
        maxLength: 96,
        // Unique per language, so a post and its translation can share a slug.
        isUnique: async (slug, context) => {
          const { document, getClient } = context
          if (!document?._id || !slug) return true
          const client = getClient({ apiVersion: '2026-11-01' })
          const id = document._id.replace(/^drafts\./, '')
          const language = (document.language as string | undefined) ?? DEFAULT_LANGUAGE
          const colliding = await client.fetch<string | null>(
            `*[_type == "post" && slug.current == $slug && language == $language && !(_id in [$id, $draftId])][0]._id`,
            { slug, language, id, draftId: `drafts.${id}` }
          )
          return !colliding
        }
      },
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'language',
      title: 'Language',
      type: 'string',
      group: 'content',
      initialValue: DEFAULT_LANGUAGE,
      options: { list: LANGUAGES },
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      description:
        'Shown under the title and in lists. Used as meta description when SEO description is empty.',
      type: 'text',
      rows: 3,
      group: 'content',
      validation: (rule) => rule.required().max(300)
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover image',
      type: 'image',
      group: 'content',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          validation: (rule) => rule.required()
        })
      ]
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      group: 'content',
      to: [{ type: 'author' }]
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      description: 'A post shows on the site once it is published and has this date.',
      type: 'datetime',
      group: 'content',
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'updatedAt',
      title: 'Updated at',
      description:
        'Set only after a meaningful content update (dateModified in the structured data).',
      type: 'datetime',
      group: 'content',
      validation: (rule) =>
        rule.custom((value, context) => {
          const publishedAt = (context.document as { publishedAt?: string } | undefined)
            ?.publishedAt
          if (value && publishedAt && new Date(value) < new Date(publishedAt))
            return 'Updated at cannot be earlier than Published at.'
          return true
        })
    }),
    defineField({
      name: 'topics',
      title: 'Topics',
      type: 'array',
      group: 'content',
      of: [{ type: 'reference', to: [{ type: 'topic' }] }]
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      group: 'content',
      of: articleBodyMembers
    }),
    defineField({
      name: 'quickSummary',
      title: 'Quick summary',
      description:
        '2 to 5 concrete lines shown as a list at the top of the post. Do not copy the excerpt.',
      type: 'array',
      group: 'content',
      of: [{ type: 'string' }],
      validation: (rule) => rule.max(5)
    }),
    defineField({
      name: 'faq',
      title: 'FAQ',
      description: 'Shown on the page and as FAQPage structured data.',
      type: 'array',
      group: 'content',
      of: [{ type: 'faqItem' }]
    }),
    defineField({
      name: 'relatedArticles',
      title: 'Related articles',
      description: 'Up to 5 posts in the same language, shown at the end of the post.',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'reference',
          to: [{ type: 'post' }],
          options: {
            filter: ({ document }) => {
              const id = document._id.replace(/^drafts\./, '')
              return {
                filter: 'language == $language && !(_id in [$id, $draftId])',
                params: {
                  language: (document.language as string | undefined) ?? DEFAULT_LANGUAGE,
                  id,
                  draftId: `drafts.${id}`
                }
              }
            }
          }
        }
      ],
      validation: (rule) => rule.max(5).unique()
    }),
    defineField({ name: 'seoTitle', title: 'SEO title', type: 'string', group: 'seo' }),
    defineField({
      name: 'seoDescription',
      title: 'SEO description',
      type: 'text',
      rows: 3,
      group: 'seo'
    }),
    defineField({
      name: 'ogImage',
      title: 'Open Graph image',
      description: '1200×630. Falls back to the cover image, then to a generated card.',
      type: 'image',
      group: 'seo',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })]
    })
  ],
  orderings: [
    {
      title: 'Published, newest',
      name: 'publishedDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }]
    }
  ],
  preview: {
    select: { title: 'title', language: 'language', media: 'coverImage' },
    prepare: ({ title, language, media }) => ({
      title,
      subtitle: typeof language === 'string' ? language.toUpperCase() : undefined,
      media
    })
  }
})

export const blogTypes = [post, author, topic, cta, embed]

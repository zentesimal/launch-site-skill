import { defineArrayMember, defineField, defineType } from 'sanity'
import { DEFAULT_LANGUAGE, LANGUAGES } from './language'

/** Privacy policy, terms, cookie policy… served at /legal/<slug> for each slug in sections.legal. */
export const legalPage = defineType({
  name: 'legalPage',
  title: 'Legal page',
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
      description:
        'privacy, terms, cookies, or any slug listed in sections.legal of site.config.json',
      type: 'slug',
      options: { source: 'title', maxLength: 64 },
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'language',
      title: 'Language',
      type: 'string',
      initialValue: DEFAULT_LANGUAGE,
      options: { list: LANGUAGES },
      validation: (rule) => rule.required()
    }),
    defineField({ name: 'updatedAt', title: 'Last updated', type: 'date' }),
    defineField({ name: 'seoDescription', title: 'SEO description', type: 'text', rows: 2 }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Heading 2', value: 'h2' },
            { title: 'Heading 3', value: 'h3' }
          ]
        }),
        defineArrayMember({ type: 'table' })
      ]
    })
  ],
  preview: { select: { title: 'title', subtitle: 'slug.current' } }
})

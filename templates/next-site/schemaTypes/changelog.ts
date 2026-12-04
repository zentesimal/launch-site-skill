import { defineArrayMember, defineField, defineType } from 'sanity'
import { DEFAULT_LANGUAGE, LANGUAGES } from './language'

export const changelogEntry = defineType({
  name: 'changelogEntry',
  title: 'Changelog entry',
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
      title: 'Anchor',
      description: 'Used for the link to this entry (/changelog#anchor).',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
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
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (rule) => rule.required()
    }),
    defineField({
      name: 'version',
      title: 'Version',
      description: 'Optional, for example 1.4.0',
      type: 'string'
    }),
    defineField({
      name: 'kind',
      title: 'Kind',
      type: 'string',
      options: {
        list: [
          { title: 'New', value: 'new' },
          { title: 'Improved', value: 'improved' },
          { title: 'Fixed', value: 'fixed' }
        ],
        layout: 'radio',
        direction: 'horizontal'
      },
      initialValue: 'new'
    }),
    defineField({ name: 'summary', title: 'Summary', type: 'text', rows: 2 }),
    defineField({
      name: 'body',
      title: 'Details',
      type: 'array',
      of: [
        defineArrayMember({ type: 'block' }),
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })]
        }),
        defineArrayMember({ type: 'callout' }),
        defineArrayMember({ type: 'embed' })
      ]
    })
  ],
  orderings: [
    { title: 'Date, newest', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }
  ],
  preview: {
    select: { title: 'title', date: 'date', kind: 'kind' },
    prepare: ({ title, date, kind }) => ({
      title,
      subtitle: [date, kind].filter(Boolean).join(' · ')
    })
  }
})

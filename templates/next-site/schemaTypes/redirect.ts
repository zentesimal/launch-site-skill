import { defineField, defineType } from 'sanity'

const pathRule = (value: string | undefined) =>
  !value || value.startsWith('/') ? true : 'Must start with /'

/**
 * One document per moved URL; the site answers with a redirect (src/proxy.ts). The blog skill
 * creates one when the slug of a published post changes.
 */
export const redirect = defineType({
  name: 'redirect',
  title: 'Redirect',
  type: 'document',
  fields: [
    defineField({
      name: 'fromPath',
      title: 'From path',
      description: 'Path on your site, for example /blog/old-slug',
      type: 'string',
      validation: (rule) => rule.required().custom(pathRule)
    }),
    defineField({
      name: 'toPath',
      title: 'To path',
      description: 'Destination path, for example /blog/new-slug',
      type: 'string',
      validation: (rule) => rule.required().custom(pathRule)
    }),
    defineField({
      name: 'permanent',
      title: 'Permanent (308)',
      type: 'boolean',
      initialValue: true
    })
  ],
  preview: { select: { title: 'fromPath', subtitle: 'toPath' } }
})

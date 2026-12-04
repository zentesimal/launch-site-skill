'use client'

import { documentInternationalization } from '@sanity/document-internationalization'
import { visionTool } from '@sanity/vision'
import { defineConfig } from 'sanity'
import { presentationTool } from 'sanity/presentation'
import { structureTool } from 'sanity/structure'
import { resolve } from './sanity/presentation'
import { structure } from './sanity/structure'
import { schemaTypes } from './schemaTypes'
import { siteConfig as site } from './siteConfig'

/**
 * The Studio, served by the site at /studio (routes.studio in site.config.json).
 * Project and dataset come from site.config.json; NEXT_PUBLIC_SANITY_* env vars override them.
 */
const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || site.sanity.projectId || 'missing-project-id'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || site.sanity.dataset || 'production'
const languages = [site.languages.default, ...site.languages.others]

export default defineConfig({
  name: 'default',
  title: site.name,
  basePath: `/${site.routes.studio}`,
  projectId,
  dataset,
  plugins: [
    structureTool({ structure }),
    presentationTool({
      resolve,
      previewUrl: { previewMode: { enable: '/api/draft-mode/enable' } }
    }),
    // Links translations of the same post, article or page, for hreflang and the language menu.
    ...(languages.length > 1
      ? [
          documentInternationalization({
            supportedLanguages: languages.map((id) => ({ id, title: id.toUpperCase() })),
            schemaTypes: ['post', 'helpArticle', 'helpCategory', 'changelogEntry', 'legalPage']
          })
        ]
      : []),
    visionTool({ defaultApiVersion: site.sanity.apiVersion })
  ],
  schema: { types: schemaTypes }
})

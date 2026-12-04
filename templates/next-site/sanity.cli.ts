import { defineCliConfig } from 'sanity/cli'
import { siteConfig as site } from './siteConfig'

/** Lets `npx sanity …` (schema deploy, cors, tokens, exec) work from the site folder. */
export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || site.sanity.projectId,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || site.sanity.dataset || 'production'
  }
})

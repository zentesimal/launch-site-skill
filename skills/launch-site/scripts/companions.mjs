#!/usr/bin/env node
// Optional add-ons: other open-source skills that publish into this site. Pre-fills their config so they
// work on the first run, and prints how to install them. Never installs anything itself.
//
//   companions.mjs list                       what each add-on does and its install commands
//   companions.mjs seo-blog [--site dir]      content-flow/config.json: Sanity store, project, dataset, Studio URL
//   companions.mjs help-center [--site dir]   help-center.config.json: Sanity store, project, dataset, Studio folder
//   companions.mjs youtube <channel-url>      footer link to the channel (blog posts already play YouTube embeds)
//
// Existing config files are merged: only the keys about this site are written, the rest stays yours.
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  die,
  findSite,
  loadSite,
  merge,
  parseArgs,
  readEnvFile,
  readJson,
  saveSite,
  writeJson
} from './lib.mjs'

const TOOL = 'companions'
const UTM = 'utm_source=oss-output&utm_medium=oss&utm_campaign=launch-site-skill'

export const COMPANIONS = {
  'seo-blog': {
    name: 'Self-Healing Autopilot SEO Blog',
    job: 'Finds what your buyers search for, writes, reviews and illustrates posts, publishes them to this blog on a schedule and keeps them up to date.',
    repo: `https://github.com/zentesimal/automatic-seo-marketing-AI?${UTM}`,
    install: [
      '/plugin marketplace add zentesimal/automatic-seo-marketing-AI',
      '/plugin install self-healing-autopilot-seo-blog@self-healing-autopilot-seo-blog'
    ],
    needs: 'blog'
  },
  'help-center': {
    name: 'Self-Updating Help Center',
    job: 'Plans the help center from your support tickets and product, writes articles with real screenshots, and flags the ones a release made stale.',
    repo: `https://github.com/zentesimal/self-updating-help-center-skill?${UTM}`,
    install: [
      '/plugin marketplace add zentesimal/self-updating-help-center-skill',
      '/plugin install self-updating-help-center@self-updating-help-center'
    ],
    needs: 'help'
  },
  youtube: {
    name: 'Faceless YouTube Video Creator',
    job: 'Makes whole explainer videos (script, voice, slides) locally; embed them in posts or link the channel from the footer.',
    repo: `https://github.com/zentesimal/faceless-youtube-video-creator-skill?${UTM}`,
    install: [
      '/plugin marketplace add zentesimal/faceless-youtube-video-creator-skill',
      '/plugin install faceless-youtube-video-creator@zentesimal-skills'
    ],
    needs: null
  }
}

const { positional, flags } = parseArgs(process.argv.slice(2))
const [cmd, arg] = positional

function site() {
  const dir = findSite(flags.site)
  if (!dir) die(TOOL, 'no site here: pass --site <dir>')
  const cfg = loadSite(dir)
  const env = { ...readEnvFile(join(dir, '.env')), ...readEnvFile(join(dir, '.env.local')) }
  const url = (env.NEXT_PUBLIC_SITE_URL || cfg.url).replace(/\/$/, '')
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID || cfg.sanity?.projectId
  return { dir, cfg, url, projectId }
}

function writeMerged(file, patch) {
  mkdirSync(dirname(file), { recursive: true })
  const current = existsSync(file) ? readJson(file) : {}
  writeJson(file, merge(current, patch))
  return existsSync(file)
}

function printInstall(key) {
  const c = COMPANIONS[key]
  console.log(`install ${c.name} in Claude Code:\n  ${c.install.join('\n  ')}\n  (${c.repo})`)
}

if (cmd === 'list' || !cmd) {
  for (const [key, c] of Object.entries(COMPANIONS)) {
    console.log(
      `${key}: ${c.name}${c.needs ? ` (needs the ${c.needs} section)` : ''}\n  ${c.job}\n  ${c.install.join('\n  ')}\n`
    )
  }
} else if (cmd === 'seo-blog') {
  const { dir, cfg, url, projectId } = site()
  if (!cfg.sections.blog) die(TOOL, 'the blog section is off: `site.mjs add-section blog` first')
  if (!projectId) die(TOOL, 'no Sanity project yet: connect one first (site-sanity)')
  const file = join(dir, 'content-flow/config.json')
  const v = (value) => ({ value })
  writeMerged(file, {
    site: {
      domain: v(new URL(url).host.replace(/^www\./, '')),
      brand: v(cfg.name),
      language: v(cfg.languages.default)
    },
    cms: {
      store: v('sanity'),
      provider: v('sanity'),
      project_id: v(projectId),
      dataset: v(cfg.sanity.dataset || 'production'),
      blog_document_type: v('post'),
      help_document_type: v('helpArticle'),
      editor_url: v(`${url}/${cfg.routes.studio}`),
      field_map_confirmed: v(true)
    }
  })
  console.log(
    `wrote content-flow/config.json (Sanity ${projectId}, Studio ${url}/${cfg.routes.studio}); the blog skill's setup asks the rest`
  )
  printInstall('seo-blog')
} else if (cmd === 'help-center') {
  const { dir, cfg, url, projectId } = site()
  if (!cfg.sections.help) die(TOOL, 'the help section is off: `site.mjs add-section help` first')
  if (!projectId) die(TOOL, 'no Sanity project yet: connect one first (site-sanity)')
  const languages = [cfg.languages.default, ...cfg.languages.others]
  writeMerged(join(dir, 'help-center.config.json'), {
    product: { name: cfg.name, siteUrl: url },
    language: cfg.languages.default,
    languages,
    store: 'sanity',
    publish: {
      target: 'sanity',
      sanity: { projectId, dataset: cfg.sanity.dataset || 'production', studio: '.' }
    },
    site: { title: cfg.name, baseUrl: `${url}/${cfg.routes.help}` }
  })
  console.log(
    `wrote help-center.config.json (Sanity ${projectId}); this site's Studio already has the help-center types (schemaTypes/helpCenter.ts), so skip its schema step`
  )
  printInstall('help-center')
} else if (cmd === 'youtube') {
  const { dir, cfg } = site()
  if (!arg || !/^https:\/\/(www\.)?youtube\.com\//.test(arg))
    die(TOOL, 'usage: companions.mjs youtube https://www.youtube.com/@yourchannel')
  cfg.socials = { ...cfg.socials, youtube: arg }
  saveSite(dir, cfg)
  console.log(
    'added the YouTube channel to the footer; paste a video link as an Embed block in any post to play it in the page'
  )
  printInstall('youtube')
} else die(TOOL, 'commands: list, seo-blog, help-center, youtube')

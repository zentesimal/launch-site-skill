#!/usr/bin/env node
// Starter content for a new Sanity project, from a JSON file Claude drafts from the brief.
//
//   seed.mjs <seed.json> [--site dir]            write it with the Sanity CLI (your sign-in, no token needed)
//   seed.mjs <seed.json> --emit [--site dir]     print the documents for the Sanity MCP `create_documents` instead
//   seed.mjs --example                           print an example seed.json
//
// seed.json is an array of documents. Each needs `_type` and `title` (or `name` for an author); the
// script fills in `_id`, `slug`, `language` and dates, and turns `bodyMarkdown` into Portable Text.
// `"draft": true` creates a draft (review it in the Studio before it goes live); otherwise the
// document is published. Help categories and authors must be published: drafts can only reference
// published documents.
import { randomBytes } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { die, findSite, loadSite, parseArgs, readJson, runNpx, slugify } from './lib.mjs'

const TOOL = 'seed'
const { positional, flags } = parseArgs(process.argv.slice(2))

const EXAMPLE = [
  { _type: 'author', _id: 'author-founder', name: 'Ada Founder', url: 'https://example.com/about' },
  {
    _type: 'helpCategory',
    _id: 'help-category-getting-started',
    title: 'Getting started',
    order: 1
  },
  {
    _type: 'helpArticle',
    title: 'Create your account',
    category: 'help-category-getting-started',
    excerpt: 'Sign up and set up your workspace in two minutes.',
    bodyMarkdown:
      '## Sign up\n\nGo to the sign-up page and enter your email.\n\n## Next steps\n\n- Invite your team\n- Connect your tools',
    draft: true
  },
  {
    _type: 'post',
    title: 'Why we built Acme Notes',
    author: 'author-founder',
    excerpt: 'The problem we kept running into, and what we did about it.',
    bodyMarkdown: 'A short first post: who you are, what you are building and for whom.',
    draft: true
  },
  {
    _type: 'changelogEntry',
    title: 'Hello, world',
    kind: 'new',
    summary: 'The new site is live.',
    draft: true
  },
  {
    _type: 'legalPage',
    title: 'Privacy policy',
    slug: 'privacy',
    bodyMarkdown: '## Who we are\n\n…',
    draft: true
  }
]

if (flags.example) {
  console.log(JSON.stringify(EXAMPLE, null, 2))
  process.exit(0)
}

const key = () => randomBytes(6).toString('hex')

/** Inline Markdown (**bold**, *em*, [text](url)) → spans and link mark definitions. */
function inline(text) {
  const children = []
  const markDefs = []
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\))/g
  let last = 0
  for (const m of text.matchAll(re)) {
    if (m.index > last)
      children.push({ _type: 'span', _key: key(), text: text.slice(last, m.index), marks: [] })
    if (m[2]) children.push({ _type: 'span', _key: key(), text: m[2], marks: ['strong'] })
    else if (m[3]) children.push({ _type: 'span', _key: key(), text: m[3], marks: ['em'] })
    else {
      const k = key()
      markDefs.push({ _type: 'link', _key: k, href: m[5] })
      children.push({ _type: 'span', _key: key(), text: m[4], marks: [k] })
    }
    last = m.index + m[0].length
  }
  if (last < text.length || !children.length)
    children.push({ _type: 'span', _key: key(), text: text.slice(last), marks: [] })
  return { children, markDefs }
}

/** Markdown paragraphs, ## and ### headings, - and 1. lists → Portable Text blocks. */
export function markdownToBlocks(markdown) {
  const blocks = []
  for (const chunk of String(markdown)
    .replace(/\r/g, '')
    .split(/\n{2,}/)) {
    const lines = chunk.split('\n').filter((l) => l.trim())
    if (!lines.length) continue
    const heading = lines[0].match(/^(#{2,3})\s+(.*)$/)
    if (heading && lines.length === 1) {
      blocks.push({
        _type: 'block',
        _key: key(),
        style: heading[1].length === 2 ? 'h2' : 'h3',
        ...inline(heading[2])
      })
      continue
    }
    if (lines.every((l) => /^\s*([-*]|\d+\.)\s+/.test(l))) {
      for (const l of lines) {
        const numbered = /^\s*\d+\./.test(l)
        blocks.push({
          _type: 'block',
          _key: key(),
          style: 'normal',
          listItem: numbered ? 'number' : 'bullet',
          level: 1,
          ...inline(l.replace(/^\s*([-*]|\d+\.)\s+/, ''))
        })
      }
      continue
    }
    blocks.push({ _type: 'block', _key: key(), style: 'normal', ...inline(lines.join(' ')) })
  }
  return blocks
}

const REF_FIELDS = {
  helpArticle: { category: 'helpCategory' },
  post: { author: 'author' },
  helpCategory: { parent: 'helpCategory' }
}
const TITLE_FIELD = { author: 'name' }

function prepare(doc, cfg, index) {
  if (!doc._type) die(TOOL, `document ${index + 1} has no _type`)
  const titleField = TITLE_FIELD[doc._type] ?? 'title'
  if (!doc[titleField]) die(TOOL, `document ${index + 1} (${doc._type}) has no ${titleField}`)
  const out = { ...doc }
  const draft = !!out.draft
  delete out.draft
  const language = out.language ?? cfg.languages.default
  if (doc._type !== 'author' && doc._type !== 'topic') out.language = language
  const slug =
    typeof out.slug === 'string' ? out.slug : (out.slug?.current ?? slugify(doc[titleField]))
  if (doc._type !== 'author') out.slug = { _type: 'slug', current: slug }
  const baseId =
    out._id ?? `${doc._type}-${slug}${language !== cfg.languages.default ? `-${language}` : ''}`
  out._id = draft ? `drafts.${baseId.replace(/^drafts\./, '')}` : baseId.replace(/^drafts\./, '')
  if (draft && ['helpCategory', 'author'].includes(doc._type))
    die(
      TOOL,
      `${doc._type} "${doc[titleField]}" must be published (drafts can only reference published documents)`
    )
  for (const [field, type] of Object.entries(REF_FIELDS[doc._type] ?? {}))
    if (typeof out[field] === 'string') out[field] = { _type: 'reference', _ref: out[field] }
  if (out.bodyMarkdown !== undefined) {
    out.body = markdownToBlocks(out.bodyMarkdown)
    delete out.bodyMarkdown
  }
  const now = new Date().toISOString()
  if (doc._type === 'post' && !out.publishedAt) out.publishedAt = now
  if (doc._type === 'helpArticle' && !out.publishedAt) out.publishedAt = now
  if (doc._type === 'changelogEntry' && !out.date) out.date = now.slice(0, 10)
  if (doc._type === 'legalPage' && !out.updatedAt) out.updatedAt = now.slice(0, 10)
  if (Array.isArray(out.faq))
    out.faq = out.faq.map((f) => ({ _type: 'faqItem', _key: key(), ...f }))
  return out
}

const [file] = positional
if (!file) die(TOOL, 'usage: seed.mjs <seed.json> [--emit] [--site dir] (or --example)')
const site = findSite(flags.site)
if (!site) die(TOOL, 'no site here: pass --site <dir>')
const cfg = loadSite(site)
const input = readJson(resolve(file))
if (!Array.isArray(input)) die(TOOL, 'seed.json must be an array of documents')
// published documents first, so drafts can reference them
const docs = input
  .map((d, i) => prepare(d, cfg, i))
  .sort((a, b) => Number(a._id.startsWith('drafts.')) - Number(b._id.startsWith('drafts.')))

if (flags.emit) {
  console.log(JSON.stringify(docs, null, 2))
  process.exit(0)
}
if (!cfg.sanity?.projectId)
  die(TOOL, 'no Sanity project in site.config.json yet (sanity.projectId)')
const work = join(site, '.launch-site')
mkdirSync(work, { recursive: true })
const out = join(work, 'seed.prepared.json')
writeFileSync(out, JSON.stringify(docs, null, 2))
const res = runNpx(['sanity', 'documents', 'create', out, '--replace'], {
  cwd: site,
  stdio: 'inherit'
})
if (res.status !== 0)
  die(TOOL, 'the Sanity CLI could not create the documents (signed in? `npx sanity whoami`)')
const drafts = docs.filter((d) => d._id.startsWith('drafts.')).length
console.log(
  `seeded ${docs.length} documents (${docs.length - drafts} published, ${drafts} drafts to review in /${cfg.routes.studio})`
)

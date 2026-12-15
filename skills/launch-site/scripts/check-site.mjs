#!/usr/bin/env node
// Checks a running site, local or live: every page in the sitemap answers, has a title and description
// of a good length, one <h1>, a canonical link to itself on the site's own domain, Open Graph and
// Twitter tags, images with alt text, valid structured data and (with several languages) hreflang
// links; titles and descriptions aren't repeated across pages. The share preview is checked the way
// Facebook, X, LinkedIn and Slack fetch it (page and picture reachable, size, dimensions, caching).
// Plus robots.txt, llms.txt, RSS, the Studio, and whether the Sanity webhook endpoint is configured.
// Internal links on the home page are followed too.
//
//   check-site.mjs <base-url> [--site dir] [--max 60] [--json]
//
// Exit code 1 when something fails. Needs no dependencies (Node 22's fetch).
import { findSite, loadSite, parseArgs } from './lib.mjs'

const { positional, flags } = parseArgs(process.argv.slice(2))
const base = (positional[0] || '').replace(/\/$/, '')
if (!/^https?:\/\//.test(base)) {
  console.error('usage: check-site.mjs <base-url> [--site dir] [--max 60] [--json]')
  process.exit(1)
}
const max = Number(flags.max || 60)
const siteDir = findSite(flags.site)
const cfg = siteDir ? loadSite(siteDir) : null
const isLocal = /localhost|127\.0\.0\.1/.test(base)

const results = []
const ok = (what, detail = '') => results.push({ ok: true, what, detail })
const fail = (what, detail = '') => results.push({ ok: false, what, detail })
const warn = (what, detail = '') => results.push({ ok: null, what, detail })

async function get(url, init) {
  try {
    const res = await fetch(url, { redirect: 'manual', ...init })
    const type = res.headers.get('content-type') || ''
    const body = /text|xml|json|javascript/.test(type) ? await res.text() : ''
    return {
      status: res.status,
      type,
      body,
      location: res.headers.get('location'),
      vercelError: res.headers.get('x-vercel-error')
    }
  } catch (error) {
    return { status: 0, type: '', body: '', error: error.message }
  }
}

const decode = (v) =>
  v
    ?.replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
const attr = (html, re) => decode(html.match(re)?.[1])
const meta = (html, key) =>
  attr(html, new RegExp(`<meta[^>]+(?:property|name)="${key}"[^>]+content="([^"]*)"`, 'i'))
const pathOf = (u) => {
  try {
    return new URL(u, base).pathname.replace(/\/$/, '') || '/'
  } catch {
    return u
  }
}

function checkPage(path, html) {
  const problems = []
  const notes = []
  const title = attr(html, /<title[^>]*>([^<]*)<\/title>/i)
  const description = meta(html, 'description')
  const canonical = attr(html, /<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i)
  const ogImage = meta(html, 'og:image')
  const lang = attr(html, /<html[^>]+lang="([^"]*)"/i)
  if (!title) problems.push('no <title>')
  else if (title.length > 70)
    problems.push(`title is ${title.length} characters (search engines cut after ~60)`)
  else if (title.length > 60 || title.length < 30)
    notes.push(`title is ${title.length} characters (aim for 30–60)`)
  if (!description) problems.push('no meta description')
  else if (description.length < 70 || description.length > 160)
    notes.push(`description is ${description.length} characters (aim for 70–160)`)
  if (!canonical) problems.push('no canonical link')
  else if (!isLocal && /localhost/.test(canonical))
    problems.push(`canonical points at ${canonical}: set NEXT_PUBLIC_SITE_URL`)
  else if (pathOf(canonical) !== pathOf(path))
    notes.push(`canonical points at ${pathOf(canonical)}, not this page`)
  const h1s = (html.match(/<h1[\s>]/gi) ?? []).length
  if (!h1s) problems.push('no <h1>')
  else if (h1s > 1) notes.push(`${h1s} <h1> headings (one per page is clearer)`)
  if (!ogImage) problems.push('no og:image')
  for (const key of ['og:title', 'og:description', 'og:url', 'og:image:alt', 'twitter:card'])
    if (!meta(html, key)) (key === 'og:title' ? problems : notes).push(`no ${key}`)
  const noAlt = [...html.matchAll(/<img\b[^>]*>/gi)].filter((m) => !/\salt=/i.test(m[0])).length
  if (noAlt) notes.push(`${noAlt} image${noAlt > 1 ? 's' : ''} without alt text`)
  if (!lang) problems.push('no <html lang>')
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1])
    } catch {
      problems.push('invalid JSON-LD')
    }
  }
  const languages = cfg ? 1 + cfg.languages.others.length : 1
  if (languages > 1 && !/hreflang="x-default"/i.test(html)) problems.push('no hreflang links')
  return { problems, notes, ogImage, title, description, lang }
}

/** Width and height from a PNG, JPEG or GIF header; null for other formats. */
function imageSize(bytes) {
  const b = Buffer.from(bytes)
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47)
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) }
  if (b.length > 10 && b.toString('ascii', 0, 3) === 'GIF')
    return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null
      const marker = b[i + 1]
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) }
      i += 2 + b.readUInt16BE(i + 2)
    }
  }
  return null
}

const CRAWLERS = {
  Facebook: 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
  X: 'Twitterbot/1.0',
  LinkedIn: 'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)',
  Slack: 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)'
}

/** The share preview as the platforms fetch it: the page, then its og:image, for each crawler. */
async function checkSharePreview(pageUrl) {
  const blocked = []
  let ogImage = null
  for (const [name, ua] of Object.entries(CRAWLERS)) {
    const res = await get(pageUrl, { headers: { 'user-agent': ua }, redirect: 'follow' })
    if (res.status !== 200) blocked.push(`${name} HTTP ${res.status}`)
    else ogImage ??= meta(res.body, 'og:image')
  }
  if (blocked.length) {
    const auth = blocked.some((b) => / 40[13]$/.test(b))
    fail(
      'share preview: page',
      `${blocked.join(', ')}${auth ? ". The page asks for a login (Vercel Deployment Protection or a password): platforms can't read it. Share the production address, or turn protection off for this deployment" : ''}`
    )
    if (blocked.length === Object.keys(CRAWLERS).length) return
  } else ok('share preview: page', `readable by ${Object.keys(CRAWLERS).join(', ')}`)
  if (!ogImage) return fail('share preview: picture', 'no og:image on the page')
  if (!isLocal && /localhost/.test(ogImage))
    return fail(
      'share preview: picture',
      `${ogImage} points at localhost: set NEXT_PUBLIC_SITE_URL`
    )
  // crawlers fetch the address as written; locally it carries the public domain, so use the base
  const imageUrl = isLocal
    ? new URL(ogImage, base).href.replace(/^https?:\/\/[^/]+/, base)
    : new URL(ogImage, pageUrl).href
  const problems = []
  const notes = []
  let detail = ''
  for (const [name, ua] of Object.entries(CRAWLERS)) {
    const started = Date.now()
    let res
    let bytes
    try {
      res = await fetch(imageUrl, { headers: { 'user-agent': ua } })
      bytes = res.ok ? new Uint8Array(await res.arrayBuffer()) : null
    } catch (error) {
      problems.push(`${name}: ${error.message}`)
      continue
    }
    const ms = Date.now() - started
    const type = res.headers.get('content-type') || ''
    if (!res.ok) {
      problems.push(`${name} HTTP ${res.status}`)
      continue
    }
    if (!/^image\/(png|jpe?g|gif|webp)/.test(type)) {
      problems.push(`${name}: served as "${type}", not an image`)
      continue
    }
    if (detail) continue
    const kb = Math.round(bytes.length / 1024)
    const size = imageSize(bytes)
    detail = `${size ? `${size.width}×${size.height}, ` : ''}${kb} KB, ${ms} ms`
    if (bytes.length > 5 * 1024 * 1024)
      problems.push(`${kb} KB: X and LinkedIn refuse pictures over 5 MB`)
    else if (bytes.length > 300 * 1024)
      notes.push(`${kb} KB: WhatsApp skips pictures over about 300 KB`)
    if (size && (size.width < 600 || size.height < 315))
      problems.push(`${size.width}×${size.height} is too small for a large card (use 1200×630)`)
    else if (size && Math.abs(size.width / size.height - 1.91) > 0.1)
      notes.push(`${size.width}×${size.height}: platforms crop to 1.91:1 (1200×630)`)
    if (ms > 3000) notes.push(`took ${ms} ms: some platforms give up after a few seconds`)
    const cache = res.headers.get('cache-control') || ''
    if (!isLocal && (/no-store|no-cache/.test(cache) || /max-age=0\b/.test(cache)))
      notes.push(
        `cache-control "${cache}": the picture is redrawn on every request, so a slow first fetch can leave the preview blank`
      )
  }
  if (problems.length) fail('share preview: picture', `${ogImage} → ${problems.join('; ')}`)
  else if (notes.length) warn('share preview: picture', `${detail}; ${notes.join('; ')}`)
  else ok('share preview: picture', detail)
}

const home = await get(base + '/')
if (home.status === 404 && home.vercelError === 'NOT_FOUND') {
  fail(
    'home page',
    'HTTP 404 from Vercel (NOT_FOUND): the project likely has the "Other" framework preset, so the Next.js build is never served. Add vercel.json with "framework": "nextjs" (any `site.mjs` command adds it) and deploy again'
  )
} else if (home.status !== 200) {
  fail('home page', `HTTP ${home.status} ${home.error ?? ''}`)
} else ok('home page')

const robots = await get(base + '/robots.txt')
if (robots.status === 200 && /sitemap:/i.test(robots.body)) ok('robots.txt', 'lists the sitemap')
else fail('robots.txt', `HTTP ${robots.status}`)

const sitemap = await get(base + '/sitemap.xml')
let urls = []
if (sitemap.status === 200) {
  urls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  ok('sitemap.xml', `${urls.length} URLs`)
  if (!isLocal && urls.some((u) => /localhost/.test(u)))
    fail('sitemap URLs', 'they point at localhost: set NEXT_PUBLIC_SITE_URL on Vercel')
} else fail('sitemap.xml', `HTTP ${sitemap.status}`)

// sitemap URLs carry the public domain; fetch them on the base being checked
const toBase = (u) => {
  try {
    const parsed = new URL(u)
    return base + parsed.pathname + parsed.search
  } catch {
    return u
  }
}

const pages = new Set(urls.map(toBase))
if (home.status === 200) {
  for (const m of home.body.matchAll(/href="(\/[^"#?]*)"/g))
    if (!/^\/(_next|api|og|icon|apple-icon)/.test(m[1])) pages.add(base + m[1])
}
const checked = [...pages].slice(0, max)
const seen = { title: new Map(), description: new Map() }
for (const url of checked) {
  const res = await get(url)
  const path = url.slice(base.length) || '/'
  if (res.status >= 300 && res.status < 400) {
    warn(path, `redirects to ${res.location}`)
    continue
  }
  if (res.status !== 200) {
    const legal = cfg && res.status === 404 && path.startsWith(`/${cfg.routes.legal}/`)
    fail(
      path,
      legal
        ? 'HTTP 404: publish this legal page in the Studio, or remove its slug from sections.legal and the footer'
        : `HTTP ${res.status}`
    )
    continue
  }
  if (!/html/.test(res.type)) continue
  const { problems, notes, title, description, lang } = checkPage(path, res.body)
  if (problems.length) fail(path, [...problems, ...notes].join('; '))
  else if (notes.length) warn(path, notes.join('; '))
  else ok(path)
  for (const [key, value] of [
    ['title', title],
    ['description', description]
  ])
    if (value) {
      // per language: "Blog" can be the right title in two languages
      const id = `${lang ?? ''}\u0000${value}`
      seen[key].set(id, [...(seen[key].get(id) ?? []), path])
    }
}
if (pages.size > checked.length)
  warn('pages', `checked ${checked.length} of ${pages.size} (raise --max)`)
for (const key of ['title', 'description'])
  for (const [id, paths] of seen[key])
    if (paths.length > 1) {
      const value = id.split('\u0000')[1]
      warn(
        `same ${key} on ${paths.length} pages`,
        `${paths.slice(0, 4).join(', ')}${paths.length > 4 ? '…' : ''}: "${value.slice(0, 60)}"`
      )
    }

if (home.status === 200) await checkSharePreview(base + '/')

const llms = await get(base + '/llms.txt')
if (llms.status === 200 && llms.body.startsWith('# ')) ok('llms.txt')
else fail('llms.txt', `HTTP ${llms.status}`)

if (cfg) {
  const usesSanity =
    cfg.sections.blog ||
    cfg.sections.help ||
    cfg.sections.changelog ||
    cfg.sections.legal.length > 0
  if (cfg.sections.blog) {
    const rss = await get(`${base}/${cfg.routes.blog}/rss.xml`)
    if (rss.status === 200 && /<rss/.test(rss.body)) ok('RSS feed')
    else fail('RSS feed', `HTTP ${rss.status}`)
  }
  if (usesSanity) {
    const studio = await get(`${base}/${cfg.routes.studio}`)
    if (studio.status === 200) ok('Studio', `/${cfg.routes.studio}`)
    else fail('Studio', `HTTP ${studio.status}`)
    const hook = await get(`${base}/api/revalidate`, {
      method: 'POST',
      body: '{}',
      headers: { 'content-type': 'application/json' }
    })
    if (hook.status === 401) ok('webhook endpoint', 'secret set (unsigned calls are refused)')
    else if (hook.status === 503)
      (isLocal ? warn : fail)('webhook endpoint', 'SANITY_REVALIDATE_SECRET is not set')
    else warn('webhook endpoint', `HTTP ${hook.status}`)
  }
}

if (flags.json) console.log(JSON.stringify(results, null, 2))
else {
  for (const r of results)
    console.log(
      `${r.ok === true ? '✓' : r.ok === false ? '✗' : '!'} ${r.what}${r.detail ? `: ${r.detail}` : ''}`
    )
  const failed = results.filter((r) => r.ok === false).length
  console.log(failed ? `\n${failed} problem${failed > 1 ? 's' : ''}` : '\nall good')
  if (!isLocal) {
    const u = encodeURIComponent(base + '/')
    console.log(
      `\nsee the preview as people will: https://www.opengraph.xyz/url/${u}\nrefresh LinkedIn's cached preview: https://www.linkedin.com/post-inspector/inspect/${u}`
    )
  }
}
process.exit(results.some((r) => r.ok === false) ? 1 : 0)

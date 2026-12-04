#!/usr/bin/env node
// Checks a running site, local or live: every page in the sitemap answers, has a title, a description,
// a canonical link on the site's own domain, an Open Graph picture that loads, valid structured data and
// (with several languages) hreflang links; plus robots.txt, llms.txt, RSS, the Studio, and whether the
// Sanity webhook endpoint is configured. Internal links on the home page are followed too.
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
    return { status: res.status, type, body, location: res.headers.get('location') }
  } catch (error) {
    return { status: 0, type: '', body: '', error: error.message }
  }
}

const attr = (html, re) => html.match(re)?.[1]?.replace(/&amp;/g, '&')

function checkPage(url, html) {
  const problems = []
  const title = attr(html, /<title[^>]*>([^<]*)<\/title>/i)
  const description = attr(html, /<meta[^>]+name="description"[^>]+content="([^"]*)"/i)
  const canonical = attr(html, /<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i)
  const ogImage = attr(html, /<meta[^>]+property="og:image"[^>]+content="([^"]*)"/i)
  const lang = attr(html, /<html[^>]+lang="([^"]*)"/i)
  if (!title) problems.push('no <title>')
  else if (title.length > 70)
    problems.push(`title is ${title.length} characters (search engines cut after ~60)`)
  if (!description) problems.push('no meta description')
  if (!canonical) problems.push('no canonical link')
  else if (!isLocal && /localhost/.test(canonical))
    problems.push(`canonical points at ${canonical}: set NEXT_PUBLIC_SITE_URL`)
  if (!ogImage) problems.push('no og:image')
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
  return { problems, ogImage }
}

const home = await get(base + '/')
if (home.status !== 200) {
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
let ogChecked = false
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
  const { problems, ogImage } = checkPage(url, res.body)
  if (problems.length) fail(path, problems.join('; '))
  else ok(path)
  if (ogImage && !ogChecked) {
    ogChecked = true
    const img = await fetch(new URL(ogImage, base).href.replace(/^https?:\/\/[^/]+/, base)).catch(
      () => null
    )
    if (img?.ok && /image/.test(img.headers.get('content-type') || ''))
      ok('Open Graph picture', ogImage)
    else fail('Open Graph picture', `${ogImage} → HTTP ${img?.status ?? 'error'}`)
  }
}
if (pages.size > checked.length)
  warn('pages', `checked ${checked.length} of ${pages.size} (raise --max)`)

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
}
process.exit(results.some((r) => r.ok === false) ? 1 : 0)

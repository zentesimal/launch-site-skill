#!/usr/bin/env node
// Creates or updates the Sanity webhook that refreshes the live site on publish, with your own Sanity
// sign-in (no token). Runs the site's sanity/setup-webhook.ts through `sanity exec` on any OS.
//
//   webhook.mjs [--url https://example.com] [--site dir]   create or update it (default URL: NEXT_PUBLIC_SITE_URL in .env.local)
//   webhook.mjs --check [--site dir]                       show its last deliveries
//
// The signing secret is SANITY_REVALIDATE_SECRET from .env.local; it is never printed.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { die, findSite, parseArgs, runNpx } from './lib.mjs'

const TOOL = 'webhook'
const { flags } = parseArgs(process.argv.slice(2))
const site = findSite(flags.site)
if (!site) die(TOOL, 'no site here: pass --site <dir>')
if (!existsSync(join(site, 'sanity/setup-webhook.ts')))
  die(TOOL, 'this site has no sanity/setup-webhook.ts (no Sanity sections?)')
if (typeof flags.url === 'string' && !/^https:\/\//.test(flags.url))
  die(TOOL, '--url must be the public https address of the site')

const env = { ...process.env }
if (typeof flags.url === 'string') env.SITE_URL = flags.url
if (flags.check) env.CHECK = '1'

const res = runNpx(['sanity', 'exec', 'sanity/setup-webhook.ts', '--with-user-token'], {
  cwd: site,
  env,
  stdio: 'inherit'
})
process.exit(res.status ?? 1)

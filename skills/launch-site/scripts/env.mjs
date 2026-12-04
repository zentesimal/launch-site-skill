#!/usr/bin/env node
// Secrets for the site, kept in <site>/.env.local and never printed.
//
//   env.mjs status [--site dir]                         which keys are set (names only)
//   env.mjs secret <KEY> [--site dir]                   generate a random value if KEY is empty
//   <command> | env.mjs set <KEY> [--json-field token]  store what is piped in (whole text, or one JSON field)
//   env.mjs set <KEY> --value <value>                   store a value that isn't secret (e.g. NEXT_PUBLIC_SITE_URL)
//   env.mjs vercel <KEY...> [--env production,preview,development] [--site dir]
//                                                       copy keys to the linked Vercel project (`vercel env add`),
//                                                       the value passed on stdin
//
// Example: npx sanity tokens add "Site preview" --role viewer --json -y | node env.mjs set SANITY_API_READ_TOKEN --json-field token
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { die, findSite, parseArgs, readEnvFile, runNpx } from './lib.mjs'

const TOOL = 'env'
const { positional, flags } = parseArgs(process.argv.slice(2))
const [cmd, ...keys] = positional
const site = findSite(flags.site)
if (!site)
  die(TOOL, 'no site here (no site.config.json in this folder or above): pass --site <dir>')
const file = join(site, '.env.local')
/** Keys that must never be sent to Vercel. */
const LOCAL_ONLY = new Set(['SANITY_API_WRITE_TOKEN'])

function write(key, value) {
  if (!/^[A-Z][A-Z0-9_]*$/.test(key)) die(TOOL, `"${key}" isn't an env var name`)
  if (/[\n\r]/.test(value)) die(TOOL, `the value for ${key} has a line break`)
  const lines = existsSync(file) ? readFileSync(file, 'utf8').split('\n') : []
  const at = lines.findIndex((l) => l.startsWith(`${key}=`))
  if (at >= 0) lines[at] = `${key}=${value}`
  else {
    if (lines.length && lines[lines.length - 1] === '') lines.pop()
    lines.push(`${key}=${value}`, '')
  }
  writeFileSync(file, lines.join('\n'), { mode: 0o600 })
}

const readStdin = () => {
  try {
    return readFileSync(0, 'utf8')
  } catch {
    return ''
  }
}

if (cmd === 'status') {
  const env = readEnvFile(file)
  const names = Object.keys(env)
  console.log(
    names.length
      ? names.map((k) => `${k}: ${env[k] ? 'set' : 'empty'}`).join('\n')
      : 'no .env.local yet'
  )
} else if (cmd === 'secret') {
  for (const key of keys) {
    const env = readEnvFile(file)
    if (env[key]) console.log(`${key} already set`)
    else {
      write(key, randomBytes(32).toString('hex'))
      console.log(`${key} generated in .env.local`)
    }
  }
} else if (cmd === 'set') {
  const [key] = keys
  if (!key) die(TOOL, 'usage: <command> | env.mjs set <KEY> [--json-field name]')
  if (typeof flags.value === 'string') {
    if (/TOKEN|SECRET|KEY|PASSWORD/.test(key))
      die(TOOL, `${key} looks secret: pipe it in instead of typing it in a command`)
    write(key, flags.value)
    console.log(`${key}=${flags.value} saved in .env.local`)
    process.exit(0)
  }
  const input = readStdin().trim()
  if (!input) die(TOOL, `nothing was piped in for ${key}`)
  let value = input
  if (flags['json-field']) {
    try {
      value = JSON.parse(input)[flags['json-field']]
    } catch {
      die(
        TOOL,
        `the piped text isn't JSON (expected a "${flags['json-field']}" field); nothing was written`
      )
    }
    if (typeof value !== 'string' || !value)
      die(TOOL, `no "${flags['json-field']}" in the piped JSON; nothing was written`)
  }
  write(key, value)
  console.log(`${key} saved in .env.local (${value.length} characters, not shown)`)
} else if (cmd === 'vercel') {
  if (!keys.length)
    die(TOOL, 'usage: env.mjs vercel <KEY...> [--env production,preview,development]')
  const env = readEnvFile(file)
  const targets = String(flags.env || 'production,preview,development').split(',')
  for (const key of keys) {
    if (LOCAL_ONLY.has(key)) die(TOOL, `${key} stays on your computer; it is never sent to Vercel`)
    if (!env[key]) die(TOOL, `${key} isn't set in .env.local`)
    for (const target of targets) {
      const sensitive = !key.startsWith('NEXT_PUBLIC_') && target !== 'development'
      const res = runNpx(
        [
          'vercel',
          'env',
          'add',
          key,
          '--environment',
          target,
          '--force',
          '--yes',
          ...(sensitive ? ['--sensitive'] : ['--no-sensitive'])
        ],
        { cwd: site, input: env[key], encoding: 'utf8' }
      )
      if (res.status !== 0)
        die(
          TOOL,
          `vercel env add ${key} ${target} failed: ${(res.stderr || res.stdout).trim().split('\n').pop()}`
        )
      console.log(`${key} → Vercel ${target}${sensitive ? ' (sensitive)' : ''}`)
    }
  }
} else die(TOOL, 'commands: status, secret, set, vercel')

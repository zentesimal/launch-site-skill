// Shared helpers for the launch-site scripts: no dependencies, Node 22+.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const SKILL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** The repo root of the plugin (templates/ lives there). */
export const REPO_DIR = resolve(SKILL_DIR, '../..')
export const TEMPLATE_DIR = join(REPO_DIR, 'templates/next-site')
export const PRESETS_DIR = join(SKILL_DIR, 'presets')

export function die(tool, message, code = 1) {
  console.error(`${tool}: ${message}`)
  process.exit(code)
}

export function parseArgs(argv) {
  const positional = []
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const [key, inline] = a.slice(2).split('=', 2)
      if (inline !== undefined) flags[key] = inline
      else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) flags[key] = argv[++i]
      else flags[key] = true
    } else positional.push(a)
  }
  return { positional, flags }
}

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
export const writeJson = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n')

export function isObject(v) {
  return v && typeof v === 'object' && !Array.isArray(v)
}

/** Deep merge: objects merge, arrays and scalars replace. */
export function merge(base, over) {
  if (!isObject(base) || !isObject(over)) return over === undefined ? base : over
  const out = { ...base }
  for (const [k, v] of Object.entries(over))
    out[k] = isObject(v) && isObject(base[k]) ? merge(base[k], v) : v
  return out
}

/** The site folder: --site, else the nearest folder up from cwd with a site.config.json and a package.json. */
export function findSite(explicit) {
  if (explicit) {
    const dir = resolve(explicit)
    if (!existsSync(join(dir, 'site.config.json')))
      die('launch-site', `${dir} has no site.config.json`)
    return dir
  }
  let dir = process.cwd()
  for (;;) {
    if (existsSync(join(dir, 'site.config.json')) && existsSync(join(dir, 'package.json')))
      return dir
    const up = dirname(dir)
    if (up === dir) return null
    dir = up
  }
}

/** Full settings: site.defaults.json merged with site.config.json (only what the user changed). */
export function loadSite(dir) {
  const defaultsFile = join(dir, 'site.defaults.json')
  const defaults = existsSync(defaultsFile) ? readJson(defaultsFile) : {}
  return merge(defaults, readJson(join(dir, 'site.config.json')))
}

/** What differs from `base`: objects key by key, arrays and values as a whole. */
export function diff(value, base) {
  if (isObject(value) && isObject(base)) {
    const out = {}
    for (const [k, v] of Object.entries(value)) {
      const d = diff(v, base[k])
      if (d !== undefined) out[k] = d
    }
    return Object.keys(out).length ? out : undefined
  }
  return JSON.stringify(value) === JSON.stringify(base) ? undefined : value
}

/** Write only the keys that differ from site.defaults.json into site.config.json. */
export function saveSite(dir, cfg) {
  const defaultsFile = join(dir, 'site.defaults.json')
  const defaults = existsSync(defaultsFile) ? readJson(defaultsFile) : {}
  writeJson(join(dir, 'site.config.json'), diff(cfg, defaults) ?? {})
}

/**
 * Local settings: the brief, brand sources, setup answers and account details (Vercel team and
 * project, plan, domain, Sanity organization). In `.launch-site/`, which the site's .gitignore
 * covers, so none of it reaches the repo. Never secrets: those live in .env.local.
 */
export const SETTINGS_FILE = '.launch-site/settings.json'

export function loadSettings(dir) {
  const file = join(dir, SETTINGS_FILE)
  return existsSync(file) ? readJson(file) : {}
}

/** Deep-merge `patch` into the settings file and return the result. */
export function saveSettings(dir, patch) {
  mkdirSync(join(dir, '.launch-site'), { recursive: true })
  const next = merge(loadSettings(dir), patch)
  writeJson(join(dir, SETTINGS_FILE), next)
  return next
}

/**
 * Sites made with 0.1.x kept the Vercel project, team, domain and deploy mode in site.config.json
 * (`deploy`). Move them to the local settings as `vercel`, and drop `deploy` from the site's
 * site.defaults.json. Returns the keys moved, or null when there was nothing to do.
 */
export function migrateDeploy(dir) {
  const configFile = join(dir, 'site.config.json')
  const defaultsFile = join(dir, 'site.defaults.json')
  const config = readJson(configFile)
  const defaults = existsSync(defaultsFile) ? readJson(defaultsFile) : {}
  if (!('deploy' in config) && !('deploy' in defaults)) return null
  const vercel = Object.fromEntries(
    Object.entries(config.deploy ?? {}).filter(([, v]) => v !== '' && v != null)
  )
  if (Object.keys(vercel).length) saveSettings(dir, { vercel })
  if ('deploy' in config) {
    delete config.deploy
    writeJson(configFile, config)
  }
  if ('deploy' in defaults) {
    delete defaults.deploy
    writeJson(defaultsFile, defaults)
  }
  return Object.keys(vercel)
}

/**
 * Sites made before 0.2.1 have no vercel.json. Without `"framework": "nextjs"`, a project that
 * `vercel link --yes` creates can get the "Other" preset and serve a 404 for every page. Writes the
 * file when it's missing and returns true; leaves an existing one alone.
 */
export function ensureVercelJson(dir) {
  const file = join(dir, 'vercel.json')
  if (existsSync(file)) return false
  writeJson(file, { $schema: 'https://openapi.vercel.sh/vercel.json', framework: 'nextjs' })
  return true
}

const WIN = process.platform === 'win32'
const quoteWin = (a) => (/[\s"&|<>^()]/.test(a) ? `"${a.replace(/"/g, '""')}"` : a)

/** `npx <args>` on macOS, Linux and Windows (where npx is a .cmd and needs a shell). */
export function runNpx(args, options = {}) {
  return spawnSync(WIN ? 'npx.cmd' : 'npx', WIN ? args.map(quoteWin) : args, {
    ...options,
    shell: WIN
  })
}

export function slugify(text) {
  return String(text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50)
}

/** Read KEY=value lines of a .env file (no expansion). */
export function readEnvFile(path) {
  const out = {}
  if (!existsSync(path)) return out
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m) out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2')
  }
  return out
}

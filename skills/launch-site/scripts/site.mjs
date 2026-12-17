#!/usr/bin/env node
// Creates and reshapes a site from templates/next-site. Every change is driven by site.config.json.
//
//   site.mjs create <dir> [--answers answers.json] [--settings settings.json] [--preset clean|brand]
//                                                                      copy the template into an empty folder
//   site.mjs add-language <code> [--site dir]                          es, fr, pt-BR… (copies the copy to translate)
//   site.mjs remove-language <code> [--site dir]
//   site.mjs add-section <blog|help|changelog|legal> [--site dir]
//   site.mjs remove-section <blog|help|changelog|legal> [--site dir]
//   site.mjs look <preset> [--site dir]                                apply a look (presets/<name>/preset.json)
//   site.mjs brand --accent #hex [--background #hex] [--dark-background #hex] [--base clean]
//                  [--heading-font X] [--body-font Y] [--dry-run] [--json] [--site dir]
//                                                                      light and dark colours from brand colours
//   site.mjs settings [--json] | settings set key=value… [--site dir]  local settings (.launch-site/settings.json)
//   site.mjs fonts [--site dir]                                        rewrite src/app/fonts.ts from look.fonts
//   site.mjs status [--site dir] [--json]                              what is set up and what is missing
//   site.mjs doctor [--for local|sanity|vercel|all]                  same as doctor.mjs: tools, sign-ins, network
//
// `answers.json` is a partial site.config.json (name, languages, sections, routes, look…); anything it
// leaves out keeps the template default. `settings.json` goes to the site's local, gitignored
// .launch-site/settings.json (brief, brand sources, setup answers). Nothing here touches the network.
import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import {
  PRESETS_DIR,
  SETTINGS_FILE,
  TEMPLATE_DIR,
  die,
  ensureVercelJson,
  findSite,
  loadSettings,
  loadSite,
  merge,
  migrateDeploy,
  parseArgs,
  readEnvFile,
  readJson,
  saveSettings,
  saveSite,
  slugify,
  writeJson
} from './lib.mjs'
import { brandLook, contrastReport, normalizeHex } from './palette.mjs'

const TOOL = 'site'
const SECTIONS = ['blog', 'help', 'changelog', 'legal']
const DEFAULT_ROUTES = {
  blog: 'blog',
  help: 'help',
  changelog: 'changelog',
  legal: 'legal',
  studio: 'studio'
}
/** Files a folder may already hold and still count as empty for `create`. */
const ALLOWED_EXISTING = new Set([
  '.git',
  '.gitignore',
  '.DS_Store',
  '.claude',
  '.vscode',
  '.idea',
  'README.md',
  'LICENSE',
  'brand',
  'answers.json',
  'settings.json',
  '.launch-site'
])
const SKIP_COPY = new Set([
  'node_modules',
  '.next',
  'next-env.d.ts',
  '.env.local',
  '.vercel',
  'tsconfig.tsbuildinfo'
])
/** Studio-only packages, removed when no section needs Sanity. */
const STUDIO_DEPS = [
  'sanity',
  '@sanity/vision',
  '@sanity/document-internationalization',
  'sanity-plugin-internationalized-array',
  'styled-components'
]
/** Files only a Sanity-backed site needs (restored from the template when a section is added). */
const STUDIO_FILES = [
  'sanity.config.ts',
  'sanity.cli.ts',
  'schemaTypes',
  'sanity',
  'src/app/api/revalidate',
  'src/app/api/draft-mode'
]

const { positional, flags } = parseArgs(process.argv.slice(2))
const [cmd, arg] = positional

const usesSanity = (cfg) =>
  cfg.sections.blog ||
  cfg.sections.help ||
  cfg.sections.changelog ||
  (cfg.sections.legal ?? []).length > 0

/** Node 22.12+ is required (Next.js and Sanity); 22.22+ or 24 avoids engine warnings. */
function checkNode() {
  const [major, minor] = process.versions.node.split('.').map(Number)
  const ok = major > 22 || (major === 22 && minor >= 12)
  const quiet = major > 22 || (major === 22 && minor >= 22)
  return { ok, quiet, version: process.versions.node }
}

const localeDir = (dir) => join(dir, 'src/app/[locale]')
const rel = (dir, p) => relative(dir, p) || '.'

function loadPreset(name) {
  const file = join(PRESETS_DIR, name, 'preset.json')
  if (!existsSync(file)) {
    const have = readdirSync(PRESETS_DIR).filter((n) =>
      existsSync(join(PRESETS_DIR, n, 'preset.json'))
    )
    die(TOOL, `no look "${name}" (have: ${have.join(', ')})`)
  }
  return readJson(file)
}

function copyTemplate(dir) {
  cpSync(TEMPLATE_DIR, dir, {
    recursive: true,
    filter: (src) => !SKIP_COPY.has(basename(src))
  })
  const gi = join(dir, 'gitignore.template')
  const target = join(dir, '.gitignore')
  if (existsSync(target)) {
    const have = new Set(readFileSync(target, 'utf8').split('\n'))
    const add = readFileSync(gi, 'utf8')
      .split('\n')
      .filter((l) => l && !have.has(l))
    writeFileSync(
      target,
      readFileSync(target, 'utf8').replace(/\n?$/, '\n') + add.join('\n') + '\n'
    )
    rmSync(gi)
  } else renameSync(gi, target)
}

// ---------- fonts ----------

function fontData(dir) {
  const file = join(dir, 'node_modules/next/dist/compiled/@next/font/dist/google/font-data.json')
  return existsSync(file) ? readJson(file) : null
}

const LATIN_EXT_LANGUAGES = new Set([
  'az',
  'bs',
  'cs',
  'cy',
  'eo',
  'et',
  'ga',
  'hr',
  'hu',
  'lt',
  'lv',
  'mt',
  'pl',
  'ro',
  'sk',
  'sl',
  'tr'
])

/** src/app/fonts.ts from look.fonts ({body, heading?, code?}), any Google font. */
function writeFonts(dir, cfg) {
  const fonts = { body: 'Inter', ...(cfg.look.fonts ?? {}) }
  const data = fontData(dir)
  const roles = [
    ['body', '--font-body'],
    ['heading', '--font-heading'],
    ['code', '--font-code']
  ].filter(([role]) => fonts[role] && fonts[role] !== 'system')
  if (!roles.length) {
    writeFileSync(
      join(dir, 'src/app/fonts.ts'),
      `/*
 * look.fonts in site.config.json is "system": the device's own fonts, nothing downloaded at build
 * time (works offline). Put Google font names there and run \`site.mjs fonts\` to use web fonts.
 */
export const fontVariables = ''
`
    )
    return
  }
  const needsLatinExt = [cfg.languages.default, ...cfg.languages.others].some((l) =>
    LATIN_EXT_LANGUAGES.has(l.split('-')[0])
  )
  const ident = (name) => name.replace(/[^A-Za-z0-9]+/g, '_')
  const imports = [...new Set(roles.map(([role]) => ident(fonts[role])))]
  const lines = roles.map(([role, variable]) => {
    const family = fonts[role]
    const info = data?.[family]
    if (data && !info)
      die(TOOL, `"${family}" is not a Google font Next.js knows (look.fonts.${role})`)
    const subsets = info
      ? ['latin', ...(needsLatinExt ? ['latin-ext'] : [])].filter((s) => info.subsets.includes(s))
      : ['latin']
    const weights =
      info && !info.weights.includes('variable')
        ? `, weight: [${['400', '500', '600', '700']
            .filter((w) => info.weights.includes(w))
            .map((w) => `'${w}'`)
            .join(', ')}]`
        : ''
    return `const ${role} = ${ident(family)}({ subsets: [${subsets.map((x) => `'${x}'`).join(', ')}], variable: '${variable}', display: 'swap'${weights} })`
  })
  const source = `import { ${imports.join(', ')} } from 'next/font/google'

/*
 * Written by the launch-site skill from look.fonts in site.config.json (any Google font:
 * https://fonts.google.com). Change the names there and run \`site.mjs fonts\`, or edit this file.
 * Variables: --font-body, --font-heading and --font-code (the last two fall back to the body font).
 */
${lines.join('\n')}

export const fontVariables = [${roles.map(([role]) => `${role}.variable`).join(', ')}].join(' ')
`
  writeFileSync(join(dir, 'src/app/fonts.ts'), source)
}

// ---------- languages ----------

const LOCALE_RE = /^[a-z]{2,3}(-[A-Z]{2})?$/
const idOf = (code) => `l_${code.replace('-', '_')}`

function writeContentIndex(dir, cfg) {
  const locales = [cfg.languages.default, ...cfg.languages.others]
  const source = `import { defaultLocale, type Locale } from '../lib/i18n.ts'
${locales.map((l) => `import ${idOf(l)} from './${l}.ts'`).join('\n')}
import type { PageContent, SiteContent } from './types.ts'

/**
 * Every language's copy, one file per language (written by the launch-site skill when it adds a
 * language). A missing language falls back to the default one (the content test fails first).
 */
export const contentByLocale: Record<Locale, SiteContent> = {
${locales.map((l) => `  ${JSON.stringify(l)}: ${idOf(l)}`).join(',\n')}
}

export function getContent(locale: Locale): SiteContent {
  return contentByLocale[locale] ?? contentByLocale[defaultLocale]
}

export function getPage(locale: Locale, path: string): PageContent | undefined {
  return getContent(locale).pages[path]
}

/** Every landing page path ('/', '/pricing', ...), from the default language. */
export function pagePaths(): string[] {
  return Object.keys(getContent(defaultLocale).pages)
}
`
  writeFileSync(join(dir, 'src/content/index.ts'), source)
}

function writeUiIndex(dir) {
  const uiDir = join(dir, 'src/content/ui')
  const codes = readdirSync(uiDir)
    .filter((f) => /\.ts$/.test(f) && !['index.ts', 'types.ts'].includes(f))
    .map((f) => f.replace(/\.ts$/, ''))
    .sort()
  const source = `import { defaultLocale, type Locale } from '../../lib/i18n.ts'
${codes.map((c) => `import ${idOf(c)} from './${c}.ts'`).join('\n')}
import type { UiMessages } from './types.ts'

/** The site's own strings per language. To add a language, copy en.ts, translate it and add it here. */
export const uiByLanguage: Record<string, UiMessages> = {
${codes.map((c) => `  ${JSON.stringify(c)}: ${idOf(c)}`).join(',\n')}
}

export function getUi(locale: Locale): UiMessages {
  return uiByLanguage[locale] ?? uiByLanguage[locale.split('-')[0]] ?? uiByLanguage[defaultLocale] ?? ${idOf('en')}
}

/** \`'{n} min read'\` + 4 → \`'4 min read'\`. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\\{(\\w+)\\}/g, (_, key: string) => String(values[key] ?? ''))
}
`
  writeFileSync(join(uiDir, 'index.ts'), source)
}

/** Copy files for every configured language; returns the files that still need translating. */
function ensureLanguages(dir, cfg) {
  const todo = []
  const locales = [cfg.languages.default, ...cfg.languages.others]
  for (const code of locales)
    if (!LOCALE_RE.test(code)) die(TOOL, `"${code}" isn't a language code like en, es or pt-BR`)
  const contentDir = join(dir, 'src/content')
  const source = existsSync(join(contentDir, `${cfg.languages.default}.ts`))
    ? `${cfg.languages.default}.ts`
    : 'en.ts'
  for (const code of locales) {
    const file = join(contentDir, `${code}.ts`)
    if (!existsSync(file)) {
      writeFileSync(
        file,
        `// TRANSLATE: copied from ${source}; translate every string into "${code}" (keep the same pages and sections).\n` +
          readFileSync(join(contentDir, source), 'utf8')
      )
      todo.push(rel(dir, file))
    }
    const base = code.split('-')[0]
    const ui = join(contentDir, 'ui', `${base}.ts`)
    if (!existsSync(ui)) {
      writeFileSync(
        ui,
        `// TRANSLATE: copied from en.ts; translate every string into "${base}".\n` +
          readFileSync(join(contentDir, 'ui/en.ts'), 'utf8')
      )
      todo.push(rel(dir, ui))
    }
  }
  // content files of languages no longer configured
  if (
    cfg.languages.default !== 'en' &&
    existsSync(join(contentDir, 'en.ts')) &&
    !locales.includes('en')
  )
    rmSync(join(contentDir, 'en.ts'))
  writeContentIndex(dir, cfg)
  writeUiIndex(dir)
  // the generated help-center schema starts new documents in the default language
  const help = join(dir, 'schemaTypes/helpCenter.ts')
  if (existsSync(help))
    writeFileSync(
      help,
      readFileSync(help, 'utf8').replace(
        /(name: 'language', type: 'string', (?:group: 'content', )?initialValue: )'[^']*'/g,
        `$1'${cfg.languages.default}'`
      )
    )
  return todo
}

// ---------- sections, routes, Studio ----------

function sectionDir(dir, cfg, section) {
  return join(localeDir(dir), cfg.routes?.[section] ?? DEFAULT_ROUTES[section])
}

function removeStudio(dir) {
  for (const f of STUDIO_FILES) rmSync(join(dir, f), { recursive: true, force: true })
  rmSync(join(dir, 'src/app', DEFAULT_ROUTES.studio), { recursive: true, force: true })
  const pkgFile = join(dir, 'package.json')
  const pkg = readJson(pkgFile)
  for (const d of STUDIO_DEPS) delete pkg.dependencies[d]
  delete pkg.scripts['sanity:deploy-schema']
  writeJson(pkgFile, pkg)
}

function restoreStudio(dir, cfg) {
  for (const f of STUDIO_FILES)
    if (!existsSync(join(dir, f))) cpSync(join(TEMPLATE_DIR, f), join(dir, f), { recursive: true })
  const studio = join(dir, 'src/app', cfg.routes.studio)
  if (!existsSync(studio)) cpSync(join(TEMPLATE_DIR, 'src/app/studio'), studio, { recursive: true })
  const pkgFile = join(dir, 'package.json')
  const pkg = readJson(pkgFile)
  const tpl = readJson(join(TEMPLATE_DIR, 'package.json'))
  for (const d of STUDIO_DEPS) pkg.dependencies[d] = tpl.dependencies[d]
  pkg.scripts['sanity:deploy-schema'] = tpl.scripts['sanity:deploy-schema']
  pkg.dependencies = Object.fromEntries(
    Object.entries(pkg.dependencies).sort(([a], [b]) => a.localeCompare(b))
  )
  writeJson(pkgFile, pkg)
}

/** Rename route folders from `from` (current names) to cfg.routes, and the Studio path in the proxy. */
function applyRoutes(dir, from, cfg) {
  for (const section of SECTIONS) {
    const a = join(localeDir(dir), from[section])
    const b = join(localeDir(dir), cfg.routes[section])
    if (a !== b && existsSync(a)) {
      if (existsSync(b)) die(TOOL, `can't rename ${rel(dir, a)}: ${rel(dir, b)} already exists`)
      renameSync(a, b)
    }
  }
  const sa = join(dir, 'src/app', from.studio)
  const sb = join(dir, 'src/app', cfg.routes.studio)
  if (sa !== sb && existsSync(sa)) renameSync(sa, sb)
  const proxy = join(dir, 'src/proxy.ts')
  writeFileSync(
    proxy,
    readFileSync(proxy, 'utf8').replace(/api\/\|[a-z0-9-]+\|og\|/, `api/|${cfg.routes.studio}|og|`)
  )
}

function applySections(dir, cfg) {
  for (const section of SECTIONS) {
    const on = section === 'legal' ? (cfg.sections.legal ?? []).length > 0 : !!cfg.sections[section]
    const folder = sectionDir(dir, cfg, section)
    if (!on) rmSync(folder, { recursive: true, force: true })
    else if (!existsSync(folder))
      cpSync(join(TEMPLATE_DIR, 'src/app/[locale]', DEFAULT_ROUTES[section]), folder, {
        recursive: true
      })
  }
  if (usesSanity(cfg)) restoreStudio(dir, cfg)
  else removeStudio(dir)
}

function validateRoutes(cfg) {
  const seen = new Set()
  for (const [key, value] of Object.entries(cfg.routes)) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(value))
      die(TOOL, `routes.${key} "${value}" must be one lowercase path segment`)
    if (seen.has(value)) die(TOOL, `routes.${key} "${value}" is used twice`)
    seen.add(value)
  }
  const reserved = [
    'api',
    'og',
    'icon',
    'apple-icon',
    ...[cfg.languages.default, ...cfg.languages.others]
  ]
  for (const [key, value] of Object.entries(cfg.routes))
    if (reserved.includes(value)) die(TOOL, `routes.${key} "${value}" is reserved`)
}

function brandLogo(dir, cfg) {
  if (cfg.logo) return
  const brand = join(dir, 'brand')
  if (!existsSync(brand)) return
  const logo = readdirSync(brand).find((f) => /^logo\.(svg|png|webp|jpe?g)$/i.test(f))
  if (!logo) return
  mkdirSync(join(dir, 'public'), { recursive: true })
  copyFileSync(join(brand, logo), join(dir, 'public', logo.toLowerCase()))
  cfg.logo = `/${logo.toLowerCase()}`
}

const saveConfig = saveSite

function requireSite() {
  const dir = findSite(flags.site)
  if (!dir)
    die(
      TOOL,
      'no site here (no site.config.json in this folder or above): pass --site <dir> or run `create` first'
    )
  const moved = migrateDeploy(dir)
  if (moved?.length)
    console.log(
      `moved deploy.${moved.join(', deploy.')} from site.config.json to ${SETTINGS_FILE} (local, not in git)`
    )
  if (ensureVercelJson(dir))
    console.log(
      'added vercel.json ("framework": "nextjs") so Vercel builds and serves the site as Next.js'
    )
  return dir
}

// ---------- brand ----------

/**
 * The look from brand colours: `brand` is `{ colors: { accent, background?, darkBackground? }, base? }`
 * as saved in the local settings. Returns the new `look` and one note per colour that had to move.
 */
function brandedLook(currentLook, brand) {
  const baseName = brand.base || 'clean'
  const preset = loadPreset(baseName)
  let tokens
  try {
    tokens = brandLook(preset.look, brand.colors ?? {})
  } catch (error) {
    die(TOOL, error.message)
  }
  const accent = normalizeHex(brand.colors.accent)
  const notes = ['light', 'dark']
    .filter((mode) => tokens[mode].accent !== accent)
    .map(
      (mode) =>
        `${mode} theme: accent ${tokens[mode].accent} instead of ${accent}, so links and labels stay readable (4.5:1)`
    )
  const look = {
    ...currentLook,
    radius: currentLook?.preset === baseName ? currentLook.radius : preset.look.radius,
    defaultTheme: brand.defaultTheme ?? preset.look.defaultTheme,
    light: tokens.light,
    dark: tokens.dark,
    preset: 'brand',
    fonts: brand.fonts ?? currentLook?.fonts ?? preset.fonts
  }
  return { look, notes, baseName }
}

function printLook(look, notes) {
  for (const mode of ['light', 'dark']) {
    const t = look[mode]
    console.log(
      `${mode}: ${Object.entries(t)
        .map(([k, v]) => `${k} ${v}`)
        .join(' · ')}`
    )
    const rows = contrastReport(t)
    console.log(
      `  contrast: ${rows.map((r) => `${r.text}/${r.bg} ${r.ratio}${r.ok ? '' : ' ✗'}`).join(' · ')}`
    )
  }
  for (const note of notes) console.log(`note: ${note}`)
}

// ---------- commands ----------

if (cmd === 'doctor') {
  // the full check lives in doctor.mjs (same flags: --for, --site, --json)
  await import('./doctor.mjs')
} else if (cmd === 'create') {
  if (!checkNode().ok)
    die(
      TOOL,
      `Node.js ${process.versions.node} is too old: install 22.12 or newer (https://nodejs.org), then run this again`
    )
  if (!arg)
    die(
      TOOL,
      'usage: site.mjs create <dir> [--answers answers.json] [--settings settings.json] [--preset clean|brand]'
    )
  const dir = resolve(arg)
  mkdirSync(dir, { recursive: true })
  const extra = readdirSync(dir).filter((f) => !ALLOWED_EXISTING.has(f))
  if (extra.length && !flags.force)
    die(
      TOOL,
      `${dir} isn't empty (${extra.slice(0, 5).join(', ')}${extra.length > 5 ? '…' : ''}). Use an empty folder: this skill creates new sites`
    )
  const answers = flags.answers ? readJson(resolve(flags.answers)) : {}
  const settingsIn = flags.settings ? readJson(resolve(flags.settings)) : {}
  const presetName = flags.preset || answers.look?.preset || 'clean'
  if (presetName === 'brand' && !settingsIn.brand?.colors?.accent)
    die(TOOL, '--preset brand needs brand.colors.accent in --settings')
  const preset = presetName === 'brand' ? null : loadPreset(presetName)

  copyTemplate(dir)
  let cfg = loadSite(dir)
  let brandNotes = []
  if (preset)
    cfg = merge(cfg, { look: { ...preset.look, fonts: preset.fonts, preset: presetName } })
  else {
    const { look, notes } = brandedLook(cfg.look, settingsIn.brand)
    cfg.look = look
    brandNotes = notes
  }
  if (answers.look?.preset === 'brand') delete answers.look.preset
  cfg = merge(cfg, answers)
  cfg.routes = { ...DEFAULT_ROUTES, ...cfg.routes }
  cfg.languages.others = [
    ...new Set(cfg.languages.others.filter((l) => l !== cfg.languages.default))
  ]
  validateRoutes(cfg)

  brandLogo(dir, cfg)
  applyRoutes(dir, DEFAULT_ROUTES, cfg)
  applySections(dir, cfg)
  const todo = ensureLanguages(dir, cfg)
  writeFonts(dir, cfg)
  const pkgFile = join(dir, 'package.json')
  const pkg = readJson(pkgFile)
  pkg.name = slugify(cfg.name) || 'my-site'
  writeJson(pkgFile, pkg)
  saveConfig(dir, cfg)
  saveSettings(
    dir,
    merge(settingsIn, {
      setup: {
        ...settingsIn.setup,
        look: presetName,
        createdAt: new Date().toISOString()
      }
    })
  )
  for (const [flag, name] of [
    ['answers', 'answers.json'],
    ['settings', 'settings.json']
  ])
    if (
      flags[flag] &&
      basename(resolve(flags[flag])) === name &&
      resolve(flags[flag]) === join(dir, name)
    )
      rmSync(resolve(flags[flag]))

  console.log(`created ${dir}`)
  console.log(
    `  look: ${presetName} · languages: ${[cfg.languages.default, ...cfg.languages.others].join(', ')}`
  )
  console.log(
    `  sections: ${SECTIONS.filter((s) => (s === 'legal' ? cfg.sections.legal.length : cfg.sections[s])).join(', ') || 'landing page only (no Sanity)'}`
  )
  if (todo.length) console.log(`  translate: ${todo.join(', ')}`)
  for (const note of brandNotes) console.log(`  note: ${note}`)
  console.log(`  local settings: ${SETTINGS_FILE} (not in git)`)
  console.log(
    'next: write src/content/<language>.ts from the brief; npm install; `site.mjs fonts` (picks the font subsets once Next.js is installed); npm run check; npm run dev'
  )
} else if (cmd === 'add-language' || cmd === 'remove-language') {
  const dir = requireSite()
  const cfg = loadSite(dir)
  if (!arg) die(TOOL, `usage: site.mjs ${cmd} <code>`)
  if (cmd === 'add-language') {
    if (arg === cfg.languages.default || cfg.languages.others.includes(arg))
      die(TOOL, `${arg} is already a language`)
    cfg.languages.others.push(arg)
  } else {
    if (arg === cfg.languages.default)
      die(TOOL, `${arg} is the default language; change languages.default first`)
    cfg.languages.others = cfg.languages.others.filter((l) => l !== arg)
    rmSync(join(dir, 'src/content', `${arg}.ts`), { force: true })
  }
  saveConfig(dir, cfg)
  if (fontData(dir)) writeFonts(dir, cfg)
  const todo = ensureLanguages(dir, cfg)
  console.log(`languages: ${[cfg.languages.default, ...cfg.languages.others].join(', ')}`)
  if (todo.length) console.log(`translate: ${todo.join(', ')}`)
} else if (cmd === 'add-section' || cmd === 'remove-section') {
  const dir = requireSite()
  const cfg = loadSite(dir)
  if (!SECTIONS.includes(arg)) die(TOOL, `usage: site.mjs ${cmd} <${SECTIONS.join('|')}>`)
  const before = usesSanity(cfg)
  if (arg === 'legal')
    cfg.sections.legal =
      cmd === 'add-section' ? (flags.pages?.split(',') ?? ['privacy', 'terms', 'cookies']) : []
  else cfg.sections[arg] = cmd === 'add-section'
  applySections(dir, cfg)
  saveConfig(dir, cfg)
  console.log(`${cmd === 'add-section' ? 'added' : 'removed'} ${arg}`)
  if (!before && usesSanity(cfg))
    console.log('the site now needs Sanity: npm install, then connect a project (site-sanity)')
  if (before && !usesSanity(cfg))
    console.log(
      'no section needs Sanity any more: the Studio was removed; npm install to drop its packages'
    )
  console.log('update the nav and footer links in src/content/<language>.ts')
} else if (cmd === 'look') {
  const dir = requireSite()
  if (!arg) die(TOOL, 'usage: site.mjs look <preset>')
  const preset = loadPreset(arg)
  const cfg = loadSite(dir)
  cfg.look = { ...cfg.look, ...preset.look, fonts: preset.fonts, preset: arg }
  saveConfig(dir, cfg)
  writeFonts(dir, cfg)
  console.log(`look: ${arg} (${preset.description})`)
} else if (cmd === 'brand') {
  const dryRun = !!flags['dry-run']
  const dir = dryRun ? findSite(flags.site) : requireSite()
  const cfg = dir ? loadSite(dir) : null
  const saved = dir ? (loadSettings(dir).brand ?? {}) : {}
  const colors = {
    ...saved.colors,
    ...(flags.accent ? { accent: flags.accent } : {}),
    ...(flags.background ? { background: flags.background } : {}),
    ...(flags['dark-background'] ? { darkBackground: flags['dark-background'] } : {})
  }
  if (!colors.accent)
    die(
      TOOL,
      'usage: site.mjs brand --accent #hex [--background #hex] [--dark-background #hex] [--base clean|bold|developer] [--heading-font X] [--body-font Y] [--dry-run] [--json]'
    )
  const currentFonts = cfg?.look.fonts
  const fonts =
    flags['heading-font'] || flags['body-font']
      ? {
          ...(currentFonts ?? {}),
          ...(flags['body-font'] ? { body: flags['body-font'] } : {}),
          ...(flags['heading-font'] ? { heading: flags['heading-font'] } : {})
        }
      : saved.fonts
  const base =
    flags.base ||
    saved.base ||
    (cfg && cfg.look.preset !== 'brand' ? cfg.look.preset : null) ||
    'clean'
  const brand = { ...saved, colors, base, ...(fonts ? { fonts } : {}) }
  const { look, notes } = brandedLook(cfg?.look, brand)
  if (flags.json)
    console.log(
      JSON.stringify(
        {
          look,
          notes,
          contrast: { light: contrastReport(look.light), dark: contrastReport(look.dark) }
        },
        null,
        2
      )
    )
  else printLook(look, notes)
  if (!dryRun) {
    cfg.look = look
    saveConfig(dir, cfg)
    saveSettings(dir, { brand })
    writeFonts(dir, cfg)
    if (!flags.json)
      console.log(`look: brand (from ${colors.accent}, base ${base}); saved in site.config.json`)
  }
} else if (cmd === 'settings') {
  const dir = requireSite()
  if (arg === 'set') {
    const pairs = positional.slice(2)
    if (!pairs.length) die(TOOL, 'usage: site.mjs settings set key.path=value …')
    let patch = {}
    for (const pair of pairs) {
      const at = pair.indexOf('=')
      if (at < 1) die(TOOL, `"${pair}" isn't key=value`)
      const key = pair.slice(0, at)
      if (/token|secret|password|apikey|api_key/i.test(key))
        die(
          TOOL,
          `"${key}" looks like a secret: secrets go in .env.local through env.mjs, never here`
        )
      const raw = pair.slice(at + 1)
      let value = raw
      try {
        value = JSON.parse(raw)
      } catch {}
      const obj = key
        .split('.')
        .reverse()
        .reduce((acc, part) => ({ [part]: acc }), value)
      patch = merge(patch, obj)
    }
    saveSettings(dir, patch)
    console.log(`saved ${pairs.map((p) => p.split('=')[0]).join(', ')} in ${SETTINGS_FILE}`)
  } else if (arg) die(TOOL, 'usage: site.mjs settings [--json] | settings set key=value …')
  else {
    const settings = loadSettings(dir)
    if (flags.json) console.log(JSON.stringify(settings, null, 2))
    else if (!Object.keys(settings).length) console.log(`${SETTINGS_FILE}: empty`)
    else {
      console.log(`${SETTINGS_FILE} (local, not in git):`)
      for (const [k, v] of Object.entries(settings))
        console.log(`  ${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
    }
  }
} else if (cmd === 'fonts') {
  const dir = requireSite()
  const cfg = loadSite(dir)
  writeFonts(dir, cfg)
  console.log(
    `wrote src/app/fonts.ts (${Object.entries(cfg.look.fonts ?? {})
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ')})`
  )
} else if (cmd === 'status') {
  const dir = requireSite()
  const cfg = loadSite(dir)
  const env = { ...readEnvFile(join(dir, '.env')), ...readEnvFile(join(dir, '.env.local')) }
  const has = (k) => !!env[k]
  let remote = null
  try {
    remote = execFileSync('git', ['remote', 'get-url', 'origin'], {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()
  } catch {}
  const vercel = existsSync(join(dir, '.vercel/project.json'))
    ? readJson(join(dir, '.vercel/project.json'))
    : null
  const settings = loadSettings(dir)
  const translate = readdirSync(join(dir, 'src/content'))
    .concat(readdirSync(join(dir, 'src/content/ui')).map((f) => `ui/${f}`))
    .filter(
      (f) =>
        f.endsWith('.ts') &&
        readFileSync(join(dir, 'src/content', f), 'utf8').startsWith('// TRANSLATE')
    )
  const status = {
    site: dir,
    name: cfg.name,
    url: env.NEXT_PUBLIC_SITE_URL || cfg.url,
    languages: [cfg.languages.default, ...cfg.languages.others],
    sections: SECTIONS.filter((s) => (s === 'legal' ? cfg.sections.legal.length : cfg.sections[s])),
    look: cfg.look.preset,
    installed: existsSync(join(dir, 'node_modules/next')),
    sanity: usesSanity(cfg)
      ? {
          projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID || cfg.sanity.projectId || null,
          dataset: cfg.sanity.dataset,
          readToken: has('SANITY_API_READ_TOKEN'),
          webhookSecret: has('SANITY_REVALIDATE_SECRET'),
          writeToken: has('SANITY_API_WRITE_TOKEN')
        }
      : 'not needed (landing page only)',
    vercel: vercel
      ? {
          projectId: vercel.projectId,
          orgId: vercel.orgId,
          project: settings.vercel?.project ?? null,
          team: settings.vercel?.team ?? null,
          plan: settings.vercel?.plan ?? null,
          domain: settings.vercel?.domain ?? null,
          mode: settings.vercel?.mode ?? null
        }
      : settings.vercel?.plan
        ? { plan: settings.vercel.plan, linked: false }
        : null,
    settings: {
      file: SETTINGS_FILE,
      brief: !!settings.brief,
      brand: settings.brand ?? null,
      setup: settings.setup ?? null
    },
    git: remote,
    translate,
    credit: cfg.credit
  }
  if (flags.json) console.log(JSON.stringify(status, null, 2))
  else {
    console.log(`${status.name} · ${status.url}`)
    console.log(`  folder: ${status.site}${status.installed ? '' : ' (npm install not run yet)'}`)
    console.log(
      `  languages: ${status.languages.join(', ')} · look: ${status.look} · sections: ${status.sections.join(', ') || 'landing only'}`
    )
    if (typeof status.sanity === 'string') console.log(`  sanity: ${status.sanity}`)
    else
      console.log(
        `  sanity: ${status.sanity.projectId ? `project ${status.sanity.projectId}/${status.sanity.dataset}` : 'no project yet'} · preview token ${status.sanity.readToken ? 'yes' : 'no'} · webhook secret ${status.sanity.webhookSecret ? 'yes' : 'no'}`
      )
    const v = status.vercel
    console.log(
      `  vercel: ${v?.projectId ? `linked (${v.project ?? v.projectId}${v.plan ? `, ${v.plan}` : ''}${v.domain ? `, ${v.domain}` : ''}${v.mode === 'git' ? ', deploys on push' : v.mode === 'cli' ? ', deploys with `npm run deploy`' : ''})` : `not linked${v?.plan ? ` (plan chosen: ${v.plan})` : ''}`} · git remote: ${status.git ?? 'none'}`
    )
    console.log(
      `  local settings (${SETTINGS_FILE}, not in git): brief ${status.settings.brief ? 'yes' : 'no'} · brand ${status.settings.brand?.colors?.accent ?? 'none'}${status.settings.setup?.confirmed ? ' · resources confirmed' : ''}`
    )
    if (translate.length) console.log(`  still to translate: ${translate.join(', ')}`)
  }
} else {
  die(
    TOOL,
    'commands: doctor, create, add-language, remove-language, add-section, remove-section, look, brand, settings, fonts, status'
  )
}

#!/usr/bin/env node
// Checks every tool, account and connection the launch-site skills need, and says exactly what to do
// about each one. Read-only: it installs nothing, changes nothing, prints no secret.
//
//   doctor.mjs [--for local|sanity|vercel|all] [--site dir] [--json]
//
// --for picks the stage you're about to run (default: local). Each stage includes the ones before it:
//   local   build and run the site on this computer (no accounts), and Playwright for screenshots
//   sanity  + the Sanity CLI sign-in and api.sanity.io
//   vercel  + the Vercel CLI sign-in, api.vercel.com, git, and whether the linked project deploys on push
//   all     every check, including the optional GitHub CLI
//
// Deterministic: the same checks in the same order, each with a fixed id, a status (ok, warn, fail,
// skip) and a fixed message and fix for this OS. Exit code 0 when no required check fails, 1 when one
// does, 2 on bad arguments. --json prints {"stage", "platform", "ok", "checks": [...]} instead.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statfsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { SKILL_DIR, findSite, parseArgs } from './lib.mjs'

const { flags } = parseArgs(process.argv.slice(2))
const STAGES = ['local', 'sanity', 'vercel', 'all']
const stage = typeof flags.for === 'string' ? flags.for : 'local'
if (!STAGES.includes(stage)) {
  console.error(`doctor: --for must be one of ${STAGES.join(', ')}`)
  process.exit(2)
}
const level = STAGES.indexOf(stage)
const OS =
  process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'macos' : 'linux'
const site = findSite(typeof flags.site === 'string' ? flags.site : undefined)

/** Install hints per OS, so the fix is a command the person can copy. */
const HINT = {
  node: {
    macos:
      'Install Node.js 24 LTS: `brew install node@24`, or `nvm install 24` (https://nodejs.org)',
    linux:
      'Install Node.js 24 LTS with nvm: `nvm install 24` (https://github.com/nvm-sh/nvm), or from https://nodejs.org',
    windows:
      'Install Node.js 24 LTS: `winget install OpenJS.NodeJS.LTS`, or from https://nodejs.org'
  },
  git: {
    macos: '`xcode-select --install` or `brew install git`',
    linux: "`sudo apt install git` (or your distribution's package manager)",
    windows: '`winget install Git.Git`'
  },
  gh: {
    macos: '`brew install gh`, then `gh auth login`',
    linux: 'https://github.com/cli/cli#installation, then `gh auth login`',
    windows: '`winget install GitHub.cli`, then `gh auth login`'
  }
}

const checks = []
/**
 * @param {string} id stable identifier
 * @param {boolean} required whether a fail blocks this stage
 * @param {'ok'|'warn'|'fail'|'skip'} status
 * @param {string} message what was found
 * @param {string} [fix] what to do (empty when ok)
 */
function add(id, required, status, message, fix = '') {
  checks.push({ id, required, status, message, fix })
}

function run(cmd, args) {
  try {
    return execFileSync(process.platform === 'win32' ? `${cmd}.cmd` : cmd, args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      shell: process.platform === 'win32',
      timeout: 15000
    }).trim()
  } catch {
    return null
  }
}

/** git.exe isn't a .cmd on Windows. */
function runExe(cmd, args) {
  try {
    return execFileSync(cmd, args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 15000
    }).trim()
  } catch {
    return null
  }
}

async function reachable(url) {
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(5000)
    })
    return res.status > 0 && res.status < 500
  } catch {
    return false
  }
}

const version = (text) => (text?.match(/(\d+)\.(\d+)\.(\d+)/) ?? []).slice(1).map(Number)
const atLeast = ([a, b, c], [x, y, z]) => a > x || (a === x && (b > y || (b === y && c >= z)))

// ---------- local: build and run the site ----------

const node = version(process.versions.node)
if (!atLeast(node, [22, 12, 0]))
  add(
    'node',
    true,
    'fail',
    `Node.js ${process.versions.node} is older than 22.12, which Next.js 16 and Sanity need`,
    HINT.node[OS]
  )
else if (!atLeast(node, [22, 22, 0]))
  add(
    'node',
    true,
    'warn',
    `Node.js ${process.versions.node} works; npm prints engine warnings below 22.22`,
    `Optional: upgrade to 24 LTS. ${HINT.node[OS]}`
  )
else add('node', true, 'ok', `Node.js ${process.versions.node}`)

const npmVersion = run('npm', ['-v'])
if (!npmVersion)
  add('npm', true, 'fail', 'npm not found', `npm comes with Node.js. ${HINT.node[OS]}`)
else if (!atLeast(version(npmVersion), [10, 0, 0]))
  add('npm', true, 'warn', `npm ${npmVersion} is old`, 'Run `npm install -g npm@latest`')
else add('npm', true, 'ok', `npm ${npmVersion}`)

if (await reachable('https://registry.npmjs.org/'))
  add('net.npm', true, 'ok', 'registry.npmjs.org reachable (npm install)')
else
  add(
    'net.npm',
    true,
    'fail',
    'registry.npmjs.org unreachable: npm install will fail',
    'Check the connection, proxy or firewall (npm reads proxy settings from `npm config get proxy`)'
  )

const fontsOk =
  (await reachable('https://fonts.googleapis.com/')) &&
  (await reachable('https://fonts.gstatic.com/'))
const systemFonts = (() => {
  if (!site) return false
  try {
    return (
      JSON.parse(readFileSync(join(site, 'site.config.json'), 'utf8'))?.look?.fonts?.body ===
      'system'
    )
  } catch {
    return false
  }
})()
if (systemFonts)
  add('net.fonts', false, 'skip', 'look.fonts is "system": no fonts are downloaded at build time')
else if (fontsOk)
  add('net.fonts', false, 'ok', 'Google Fonts reachable (fonts are downloaded at build time)')
else
  add(
    'net.fonts',
    false,
    'warn',
    'Google Fonts unreachable: `npm run build` will fail to download the fonts',
    'Set `look.fonts` to `{ "body": "system" }` in site.config.json, then `node site.mjs fonts`'
  )

const diskDir = site ?? process.cwd()
try {
  const fs = statfsSync(diskDir)
  const freeGb = (fs.bavail * fs.bsize) / 1024 ** 3
  if (freeGb < 1.5)
    add(
      'disk',
      true,
      'fail',
      `${freeGb.toFixed(1)} GB free; a site with Sanity needs about 1.5 GB (node_modules and the build)`,
      'Free some disk space'
    )
  else add('disk', true, 'ok', `${freeGb.toFixed(0)} GB free`)
} catch {
  add('disk', true, 'skip', 'could not read free disk space on this system')
}

if (site) {
  const installed = existsSync(join(site, 'node_modules/next/package.json'))
  add(
    'site.install',
    false,
    installed ? 'ok' : 'warn',
    installed ? `packages installed in ${site}` : `packages not installed yet in ${site}`,
    installed ? '' : 'Run `npm install` in the site folder'
  )
}

// Screenshots are part of setup (site-landing), so this is checked from the first stage.
let playwright = null
try {
  playwright = createRequire(join(SKILL_DIR, 'package.json'))('playwright')
} catch {}
const playwrightFix = `Run \`npm install && npx playwright install chromium\` in ${resolve(SKILL_DIR)}, or the screenshots are taken with the browser tool instead`
if (!playwright)
  add(
    'playwright',
    false,
    'warn',
    'Playwright not installed: takes the screenshots automatically',
    playwrightFix
  )
else {
  const exe = (() => {
    try {
      return playwright.chromium.executablePath()
    } catch {
      return null
    }
  })()
  if (exe && existsSync(exe))
    add('playwright', false, 'ok', 'Playwright and Chromium installed (screenshots)')
  else
    add(
      'playwright',
      false,
      'warn',
      'Playwright installed but Chromium is missing',
      `Run \`npx playwright install chromium\` in ${resolve(SKILL_DIR)}`
    )
}

// ---------- sanity ----------

if (level >= 1) {
  if (await reachable('https://api.sanity.io/'))
    add('net.sanity', true, 'ok', 'api.sanity.io reachable')
  else
    add(
      'net.sanity',
      true,
      'fail',
      'api.sanity.io unreachable',
      'Check the connection, proxy or firewall'
    )

  const xdg = process.env.XDG_CONFIG_HOME || join(homedir(), '.config')
  const sanityConfig = join(xdg, 'sanity', 'config.json')
  let signedIn = !!process.env.SANITY_AUTH_TOKEN
  if (!signedIn && existsSync(sanityConfig)) {
    try {
      signedIn = !!JSON.parse(readFileSync(sanityConfig, 'utf8')).authToken
    } catch {}
  }
  if (signedIn) add('sanity.login', true, 'ok', 'signed in to the Sanity CLI')
  else
    add(
      'sanity.login',
      true,
      'fail',
      'not signed in to the Sanity CLI',
      'Run `npx sanity login` (free account; it opens the browser). In Claude Code: `! npx sanity login`'
    )
}

// ---------- vercel ----------

if (level >= 2) {
  if (await reachable('https://api.vercel.com/'))
    add('net.vercel', true, 'ok', 'api.vercel.com reachable')
  else
    add(
      'net.vercel',
      true,
      'fail',
      'api.vercel.com unreachable',
      'Check the connection, proxy or firewall'
    )

  const dataDirs = [
    process.env.XDG_DATA_HOME && join(process.env.XDG_DATA_HOME, 'com.vercel.cli'),
    join(homedir(), 'Library', 'Application Support', 'com.vercel.cli'),
    join(homedir(), '.local', 'share', 'com.vercel.cli'),
    process.env.APPDATA && join(process.env.APPDATA, 'com.vercel.cli', 'Data'),
    process.env.APPDATA && join(process.env.APPDATA, 'com.vercel.cli')
  ].filter(Boolean)
  let vercelToken = process.env.VERCEL_TOKEN || null
  for (const dir of dataDirs) {
    if (vercelToken) break
    const auth = join(dir, 'auth.json')
    if (!existsSync(auth)) continue
    try {
      vercelToken = JSON.parse(readFileSync(auth, 'utf8')).token || null
    } catch {}
  }
  const vercelIn = !!vercelToken
  if (vercelIn) add('vercel.login', true, 'ok', 'signed in to the Vercel CLI')
  else
    add(
      'vercel.login',
      true,
      'fail',
      'not signed in to the Vercel CLI',
      'Run `npx vercel login` (Hobby is free for personal, non-commercial sites; commercial sites need Pro). In Claude Code: `! npx vercel login`'
    )

  const gitVersion = runExe('git', ['--version'])
  if (!gitVersion)
    add(
      'git',
      false,
      'warn',
      'git not found: deploys on every push need it (deploying from this computer still works)',
      HINT.git[OS]
    )
  else {
    add('git', false, 'ok', gitVersion.replace('git version ', 'git '))
    if (site) {
      const remote = runExe('git', ['-C', site, 'remote', 'get-url', 'origin'])
      add(
        'git.remote',
        false,
        remote ? 'ok' : 'warn',
        remote
          ? `GitHub remote: ${remote.replace(/\/\/[^@/]*@/, '//')}`
          : 'no git remote: the skill deploys from this computer',
        remote
          ? ''
          : 'Optional: put the site on GitHub to deploy on every push (`gh repo create <name> --private --source . --push`)'
      )
    }
  }

  // A linked project that isn't connected to the GitHub repo deploys only from this computer, so
  // pushes look fine on GitHub but never reach the live site.
  const linkFile = site && join(site, '.vercel', 'project.json')
  if (linkFile && existsSync(linkFile) && vercelToken) {
    let project = null
    try {
      const { projectId, orgId } = JSON.parse(readFileSync(linkFile, 'utf8'))
      const team = orgId?.startsWith('team_') ? `?teamId=${orgId}` : ''
      const res = await fetch(`https://api.vercel.com/v9/projects/${projectId}${team}`, {
        headers: { Authorization: `Bearer ${vercelToken}` },
        signal: AbortSignal.timeout(8000)
      })
      if (res.ok) project = await res.json()
    } catch {}
    const remote = runExe('git', ['-C', site, 'remote', 'get-url', 'origin'])
    if (!project)
      add('vercel.git', false, 'skip', 'could not read the Vercel project to see how it deploys')
    else if (project.link?.repo)
      add(
        'vercel.git',
        false,
        'ok',
        `Vercel deploys on every push to ${[project.link.org, project.link.repo].filter(Boolean).join('/')}`
      )
    else if (remote && /github\.com/.test(remote))
      add(
        'vercel.git',
        false,
        'warn',
        `Vercel project "${project.name}" isn't connected to the GitHub repo: pushes don't update the live site, only \`npx vercel deploy --prod\` does`,
        "Run `npx vercel git connect` in the site folder. If it says Vercel can't reach the repo, give Vercel's GitHub app access to it at https://github.com/apps/vercel/installations/new (for an organization, an owner may have to approve), then run it again"
      )
    else add('vercel.git', false, 'skip', 'no GitHub remote: the site deploys from this computer')
  }
}

// ---------- all: optional extras ----------

if (level >= 3) {
  const gh = runExe('gh', ['--version'])
  add(
    'gh',
    false,
    gh ? 'ok' : 'warn',
    gh ? gh.split('\n')[0] : 'GitHub CLI not found: creates the GitHub repo from the terminal',
    gh ? '' : HINT.gh[OS]
  )
}

// ---------- report ----------

const blocking = checks.filter((c) => c.required && c.status === 'fail')
const result = { stage, platform: OS, ok: blocking.length === 0, checks }
if (flags.json) console.log(JSON.stringify(result, null, 2))
else {
  const icon = { ok: '✓', warn: '!', fail: '✗', skip: '-' }
  console.log(`launch-site doctor · stage: ${stage} · ${OS}`)
  for (const c of checks) {
    console.log(
      `${icon[c.status]} ${c.id.padEnd(13)} ${c.message}${c.required ? '' : ' (optional)'}`
    )
    if (c.fix && c.status !== 'ok') console.log(`  → ${c.fix}`)
  }
  console.log(
    blocking.length
      ? `\nNot ready for "${stage}": fix the ✗ lines above (${blocking.map((c) => c.id).join(', ')}).`
      : `\nReady for "${stage}".${checks.some((c) => c.status === 'warn') ? " The ! lines are worth a look but don't block." : ''}`
  )
}
process.exit(blocking.length ? 1 : 0)

#!/usr/bin/env node
// Screenshots of a running site at phone and desktop width, in light and dark, for every path given.
//
//   node screenshot.mjs <base-url> [--paths /,/blog,/es] [--out ./.launch-site/screens] [--full] [--only desktop-light]
//
// Needs Playwright (`npm install` in this skill folder, then `npx playwright install chromium` once).
// Without it, it says so and exits 2: take the screenshots with your browser tool instead.
import { mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const i = args.indexOf(name)
  return i < 0 ? fallback : args[i + 1]
}
const base = (args[0] || '').replace(/\/$/, '')
if (!/^https?:\/\//.test(base)) {
  console.error('usage: screenshot.mjs <base-url> [--paths /,/blog] [--out dir] [--full]')
  process.exit(1)
}
const paths = flag('--paths', '/')
  .split(',')
  .map((p) => p.trim())
  .filter(Boolean)
const out = resolve(flag('--out', './.launch-site/screens'))
const full = args.includes('--full')
const only = flag('--only', '') // e.g. desktop-light: just that viewport and scheme

let chromium
try {
  ;({ chromium } = await import('playwright'))
} catch {
  console.error(
    'screenshot: Playwright is not installed. Run `npm install && npx playwright install chromium` in the launch-site skill folder, or take the screenshots with your browser tool.'
  )
  process.exit(2)
}

const viewports = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 900 }
]
mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
const files = []
try {
  for (const scheme of ['light', 'dark']) {
    for (const vp of viewports) {
      if (only && only !== `${vp.name}-${scheme}`) continue
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
        colorScheme: scheme
      })
      const page = await context.newPage()
      for (const path of paths) {
        const res = await page.goto(base + path, { waitUntil: 'networkidle' })
        // hide the Next.js dev badge so dev-server screenshots look like the real site
        await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' }).catch(() => {})
        // a horizontal scrollbar on a phone means something is wider than the screen
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        )
        const name = `${(path.replace(/^\/|\/$/g, '') || 'home').replace(/[/#?=&]+/g, '_')}-${vp.name}-${scheme}.png`
        await page.screenshot({ path: join(out, name), fullPage: full })
        files.push(name)
        console.log(
          `${res?.status() ?? '???'} ${path} ${vp.name} ${scheme} → ${name}${overflow > 1 ? `  ⚠ ${overflow}px wider than the screen` : ''}`
        )
      }
      await context.close()
    }
  }
} finally {
  await browser.close()
}
console.log(`${files.length} screenshots in ${out}`)

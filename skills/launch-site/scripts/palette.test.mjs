import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { PRESETS_DIR } from './lib.mjs'
import { brandLook, contrast, contrastReport, normalizeHex, readableOn } from './palette.mjs'

const presets = readdirSync(PRESETS_DIR).map((name) => ({
  name,
  look: JSON.parse(readFileSync(join(PRESETS_DIR, name, 'preset.json'), 'utf8')).look
}))

const accents = [
  '#facc15', // yellow: unreadable on white as is
  '#111111', // near-black: unreadable on dark as is
  '#a7f3d0', // pastel
  '#e11d48',
  '#2563eb',
  '#808080', // mid grey: the hardest case for button text
  '#7c3aed'
]

test('every text pairing clears 4.5:1 for every preset, accent and theme', () => {
  for (const { name, look } of presets)
    for (const accent of accents)
      for (const background of [undefined, '#fdf6e3', '#1a1a2e']) {
        const out = brandLook(look, { accent, background })
        for (const mode of ['light', 'dark'])
          for (const row of contrastReport(out[mode]))
            assert.ok(
              row.ok,
              `${name} ${accent} bg=${background ?? 'preset'} ${mode}: ${row.text} on ${row.bg} = ${row.ratio}`
            )
      }
})

test('a readable accent is kept as is in the light theme', () => {
  const clean = presets.find((p) => p.name === 'clean').look
  const out = brandLook(clean, { accent: '#2563eb' })
  assert.equal(out.light.accent, '#2563eb')
})

test('a light background goes to the light theme, a dark one to the dark theme', () => {
  const base = presets.find((p) => p.name === 'clean').look
  assert.equal(
    brandLook(base, { accent: '#e11d48', background: '#fdf6e3' }).light.background,
    '#fdf6e3'
  )
  const dark = brandLook(base, { accent: '#e11d48', background: '#1a1a2e' })
  assert.equal(dark.dark.background, '#1a1a2e')
  assert.equal(dark.light.background, base.light.background)
})

test('all 13 tokens are written for both themes', () => {
  const out = brandLook(presets[0].look, { accent: '#e11d48' })
  for (const mode of ['light', 'dark']) assert.equal(Object.keys(out[mode]).length, 13)
})

test('bad colours are refused', () => {
  assert.throws(() => brandLook(presets[0].look, { accent: 'red' }))
  assert.throws(() => brandLook(presets[0].look, { accent: '#e11d48', background: 'nope' }))
})

test('helpers', () => {
  assert.equal(normalizeHex('FFF'), '#ffffff')
  assert.equal(normalizeHex('#E11D48'), '#e11d48')
  assert.equal(Math.round(contrast('#000000', '#ffffff')), 21)
  assert.ok(contrast(readableOn('#facc15', ['#ffffff']), '#ffffff') >= 4.5)
})

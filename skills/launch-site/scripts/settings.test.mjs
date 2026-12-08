import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { SETTINGS_FILE, loadSettings, migrateDeploy, saveSettings } from './lib.mjs'

const read = (dir, file) => JSON.parse(readFileSync(join(dir, file), 'utf8'))

function site(config, defaults) {
  const dir = mkdtempSync(join(tmpdir(), 'launch-site-'))
  writeFileSync(join(dir, 'site.config.json'), JSON.stringify(config))
  writeFileSync(join(dir, 'site.defaults.json'), JSON.stringify(defaults))
  return dir
}

test('0.1.x deploy settings move out of site.config.json into the local settings', () => {
  const dir = site(
    {
      name: 'Acme',
      deploy: { project: 'acme', team: 'acme-team', domain: 'acme.com', mode: 'git' }
    },
    { name: 'Your Product', deploy: { project: '', team: '', domain: '', mode: 'auto' } }
  )
  try {
    assert.deepEqual(migrateDeploy(dir).sort(), ['domain', 'mode', 'project', 'team'])
    assert.deepEqual(read(dir, 'site.config.json'), { name: 'Acme' })
    assert.equal('deploy' in read(dir, 'site.defaults.json'), false)
    assert.deepEqual(read(dir, SETTINGS_FILE).vercel, {
      project: 'acme',
      team: 'acme-team',
      domain: 'acme.com',
      mode: 'git'
    })
    assert.equal(migrateDeploy(dir), null)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('empty deploy values are dropped, and a site without deploy is left alone', () => {
  const dir = site(
    { name: 'Acme' },
    { name: 'Your Product', deploy: { project: '', mode: 'auto' } }
  )
  try {
    assert.deepEqual(migrateDeploy(dir), [])
    assert.deepEqual(loadSettings(dir), {})
    assert.equal(migrateDeploy(dir), null)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('saveSettings deep-merges', () => {
  const dir = site({}, {})
  try {
    saveSettings(dir, { vercel: { plan: 'pro' }, brand: { colors: { accent: '#e11d48' } } })
    saveSettings(dir, { vercel: { project: 'acme' } })
    assert.deepEqual(loadSettings(dir), {
      vercel: { plan: 'pro', project: 'acme' },
      brand: { colors: { accent: '#e11d48' } }
    })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

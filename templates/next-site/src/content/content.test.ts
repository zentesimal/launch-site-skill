import assert from 'node:assert/strict'
import { test } from 'node:test'
import { locales } from '../lib/i18n.ts'
import { contentByLocale } from './index.ts'
import type { Section } from './types.ts'
import { uiByLanguage } from './ui/index.ts'

const shape = (sections: Section[]) => sections.map((s) => s.type).join(',')

function emptyStrings(value: unknown, path: string, out: string[] = []): string[] {
  if (typeof value === 'string') {
    if (!value.trim()) out.push(path)
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => emptyStrings(v, `${path}[${i}]`, out))
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) emptyStrings(v, `${path}.${k}`, out)
  }
  return out
}

test('every language in site.config.json has copy and site strings', () => {
  for (const locale of locales) {
    assert.ok(
      contentByLocale[locale],
      `src/content/${locale}.ts is missing or not in src/content/index.ts`
    )
    assert.ok(
      uiByLanguage[locale] ?? uiByLanguage[locale.split('-')[0]],
      `src/content/ui/${locale}.ts is missing or not in src/content/ui/index.ts`
    )
  }
})

test('every language has the same pages with the same sections', () => {
  const [first, ...rest] = locales
  const base = contentByLocale[first]
  assert.ok(base.pages['/'], 'the home page (path "/") is missing')
  for (const locale of rest) {
    const other = contentByLocale[locale]
    if (!other) continue
    assert.deepEqual(
      Object.keys(other.pages).sort(),
      Object.keys(base.pages).sort(),
      `${locale}: pages differ`
    )
    for (const path of Object.keys(base.pages)) {
      assert.equal(
        shape(other.pages[path].sections),
        shape(base.pages[path].sections),
        `${locale} ${path}: sections differ from ${first}`
      )
    }
  }
})

test('no empty strings in the copy', () => {
  for (const locale of locales) {
    const content = contentByLocale[locale]
    if (!content) continue
    assert.deepEqual(emptyStrings(content, locale), [], `${locale}: empty strings`)
  }
})

test('page paths start with / and every page has a title and description', () => {
  for (const locale of locales) {
    const content = contentByLocale[locale]
    if (!content) continue
    for (const [path, page] of Object.entries(content.pages)) {
      assert.match(path, /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/, `${locale}: bad page path "${path}"`)
      assert.ok(page.meta.title && page.meta.description, `${locale} ${path}: meta missing`)
      assert.ok(page.meta.title.length <= 70, `${locale} ${path}: title over 70 characters`)
      assert.ok(
        page.meta.description.length <= 170,
        `${locale} ${path}: description over 170 characters`
      )
    }
  }
})

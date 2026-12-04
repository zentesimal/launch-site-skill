import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  defaultLocale,
  localeFromPathname,
  localePath,
  localeTag,
  localeUrl,
  prefixedLocales,
  stripLocalePrefix
} from './i18n.ts'

test('the default locale has no prefix', () => {
  assert.equal(localePath('/', defaultLocale), '/')
  assert.equal(localePath('/blog', defaultLocale), '/blog')
  assert.equal(localeFromPathname('/blog'), defaultLocale)
  assert.equal(localeUrl('https://example.com', '/', defaultLocale), 'https://example.com')
})

test('other locales get a prefix and round-trip', () => {
  for (const locale of prefixedLocales) {
    assert.equal(localePath('/', locale), `/${locale}`)
    assert.equal(localePath('/blog/a', locale), `/${locale}/blog/a`)
    assert.equal(localeFromPathname(`/${locale}/blog/a`), locale)
    assert.equal(stripLocalePrefix(`/${locale}/blog/a`), '/blog/a')
    assert.equal(stripLocalePrefix(`/${locale}`), '/')
  }
})

test('the internal default-locale path is stripped too', () => {
  assert.equal(stripLocalePrefix(`/${defaultLocale}`), '/')
  assert.equal(stripLocalePrefix(`/${defaultLocale}/blog`), '/blog')
  assert.equal(stripLocalePrefix('/blog'), '/blog')
})

test('locale tags', () => {
  assert.equal(localeTag('en'), 'en-US')
  assert.equal(localeTag('pt-PT'), 'pt-PT')
  assert.equal(localeTag('xx'), 'xx')
})

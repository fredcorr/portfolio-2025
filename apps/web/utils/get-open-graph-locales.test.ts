import assert from 'node:assert/strict'
import test from 'node:test'

import { Locale } from '@portfolio/types/base'
import { getOpenGraphLocales } from './get-open-graph-locales'

const slug = (current: string) => ({ _type: 'slug' as const, current })

const translations = {
  _id: 'meta-1',
  items: [
    { _id: 'a-en', language: Locale.English, slug: slug('about') },
    { _id: 'a-it', language: Locale.Italian, slug: slug('it/chi-sono') },
  ],
}

test('an English page lists Italian as its alternate', () => {
  assert.deepEqual(getOpenGraphLocales(Locale.English, { translations }), {
    locale: 'en_GB',
    alternateLocale: ['it_IT'],
  })
})

test('an Italian page lists English as its alternate', () => {
  assert.deepEqual(getOpenGraphLocales(Locale.Italian, { translations }), {
    locale: 'it_IT',
    alternateLocale: ['en_GB'],
  })
})

test('an untranslated page has no alternates', () => {
  assert.deepEqual(
    getOpenGraphLocales(Locale.English, { translations: null }),
    { locale: 'en_GB', alternateLocale: [] }
  )
})

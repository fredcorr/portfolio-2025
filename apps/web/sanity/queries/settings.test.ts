import assert from 'node:assert/strict'
import test from 'node:test'
import { evaluate, parse } from 'groq-js'
import { Locale } from '@portfolio/types/base'
import { SETTINGS_QUERY } from './settings'

/**
 * Runs the real settings query against a small dataset with groq-js, so the
 * shared `localeVersion` fragment is tested the way both the nav and the
 * footer use it.
 */

const page = (_id: string, language: Locale, slug: string) => ({
  _id,
  _type: 'page',
  language,
  title: `${_id} title`,
  slug: { _type: 'slug', current: slug },
})

const ref = (_ref: string) => ({ _type: 'reference', _ref })

const dataset = [
  page('about', Locale.English, 'about'),
  page('about-it', Locale.Italian, 'it/chi-sono'),
  page('blog', Locale.English, 'blog'),
  page('privacy', Locale.English, 'privacy'),
  page('privacy-it', Locale.Italian, 'it/privacy'),
  {
    _id: 'about-translations',
    _type: 'translation.metadata',
    translations: [
      { _key: 'en', language: Locale.English, value: ref('about') },
      { _key: 'it', language: Locale.Italian, value: ref('about-it') },
    ],
  },
  {
    _id: 'privacy-translations',
    _type: 'translation.metadata',
    translations: [
      { _key: 'en', language: Locale.English, value: ref('privacy') },
      { _key: 'it', language: Locale.Italian, value: ref('privacy-it') },
    ],
  },
  {
    _id: 'settings',
    _type: 'settings',
    navigationItems: [ref('about'), ref('blog')],
    socialLinks: [
      { _key: 'privacy', name: 'Privacy Policy', internal_ref: ref('privacy') },
      { _key: 'linkedin', name: 'LinkedIn', url: 'https://linkedin.com' },
    ],
  },
]

interface SettingsResult {
  settings: {
    navigationItems: { _id: string }[]
    socialLinks: { name: string; internal_ref: { _id: string } | null }[]
  }
}

const runSettingsQuery = async (locale: Locale): Promise<SettingsResult> => {
  const params = { locale }
  const result = await evaluate(parse(SETTINGS_QUERY, { params }), {
    dataset,
    params,
  })

  return (await result.get()) as SettingsResult
}

test('English keeps the pages Settings links to', async () => {
  const { settings } = await runSettingsQuery(Locale.English)

  assert.deepEqual(
    settings.navigationItems.map(item => item._id),
    ['about', 'blog']
  )
  assert.equal(settings.socialLinks[0].internal_ref?._id, 'privacy')
})

test('Italian swaps each page for its translation', async () => {
  const { settings } = await runSettingsQuery(Locale.Italian)

  assert.equal(settings.navigationItems[0]._id, 'about-it')
  assert.equal(settings.socialLinks[0].internal_ref?._id, 'privacy-it')
})

test('Italian leaves out a nav page that has no translation', async () => {
  const { settings } = await runSettingsQuery(Locale.Italian)

  assert.deepEqual(
    settings.navigationItems.map(item => item._id),
    ['about-it']
  )
})

test('an external footer link is unaffected by the locale', async () => {
  const { settings } = await runSettingsQuery(Locale.Italian)

  assert.equal(settings.socialLinks[1].name, 'LinkedIn')
  assert.equal(settings.socialLinks[1].internal_ref, null)
})

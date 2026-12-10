import { Locale } from '@portfolio/types/base'
import { isLocale } from '@portfolio/utils/locale'
import type { HreflangSource } from '@/utils/get-hreflang-alternates'

/**
 * Open Graph wants `language_TERRITORY` (`og:locale`), not the bare language
 * code used for `<html lang>` and hreflang.
 */
export const OPEN_GRAPH_LOCALES: Readonly<Record<Locale, string>> = {
  [Locale.English]: 'en_GB',
  [Locale.Italian]: 'it_IT',
}

export interface OpenGraphLocales {
  locale: string
  alternateLocale: string[]
}

/**
 * `og:locale` for the page's own language, plus `og:locale:alternate` for
 * every other language version that exists — read from the same translation
 * metadata as the hreflang alternates, so the two always list the same set.
 */
export const getOpenGraphLocales = (
  locale: Locale,
  page: Pick<HreflangSource, 'translations'>
): OpenGraphLocales => {
  const alternates = new Set<Locale>()

  for (const item of page.translations?.items ?? []) {
    if (
      item.slug?.current &&
      isLocale(item.language) &&
      item.language !== locale
    ) {
      alternates.add(item.language)
    }
  }

  return {
    locale: OPEN_GRAPH_LOCALES[locale],
    alternateLocale: Array.from(
      alternates,
      language => OPEN_GRAPH_LOCALES[language]
    ),
  }
}

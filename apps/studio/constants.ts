import { GlobalItemsType, Locale, PageTypeName } from '@portfolio/types/base'

export const SINGLETON_TYPES: Set<string> = new Set([
  PageTypeName.HomePage as string,
  GlobalItemsType.Settings,
])

export const SINGLETON_ACTIONS = new Set([
  'publish',
  'discardChanges',
  'restore',
  // From @sanity/document-internationalization; only registered in workspaces
  // with translations enabled, so a no-op elsewhere.
  'deleteTranslation',
])

export interface StudioLanguage {
  id: Locale
  title: string
}

/**
 * The languages content is written in, in menu order. English comes first: it
 * is the default, so it leads the structure and every Create menu.
 */
export const STUDIO_LANGUAGES: readonly StudioLanguage[] = [
  { id: Locale.English, title: 'English' },
  { id: Locale.Italian, title: 'Italiano' },
]

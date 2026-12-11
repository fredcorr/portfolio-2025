import type {
  StructureBuilder,
  StructureResolverContext,
} from 'sanity/structure'
import { LuLanguages } from 'react-icons/lu'
import HomepageItem from './structure-items/homepage'
import JournalItem from './structure-items/journal'
import PagesItem, { PAGE_STRUCTURE_TYPES } from './structure-items/pages'
import ProjectsItem from './structure-items/projects'
import SettingsItem from './structure-items/settings'
import { languageTitle } from './structure-items/language'
import {
  SINGLETON_TYPES,
  STUDIO_LANGUAGES,
  type StudioLanguage,
} from '../constants'
import { PageTypeName, PluginDocumentType } from '@portfolio/types/base'

export interface StructureOptions {
  /** Workspace has document-level translations enabled. */
  i18n?: boolean
}

const EXCLUDED_TYPES = new Set<string>([
  ...Array.from(SINGLETON_TYPES),
  ...Array.from(PAGE_STRUCTURE_TYPES),
  PageTypeName.ProjectPage as string,
  PageTypeName.ArticlePage as string,
  // Maintained by the translation plugin; editors never open these directly.
  PluginDocumentType.TranslationMetadata as string,
])

/**
 * The content tree, shared by both shapes of the structure. Without a language
 * it lists every document (workspaces without translations); with one, every
 * list is filtered to that language.
 */
const contentItems = (
  S: StructureBuilder,
  context: StructureResolverContext,
  language?: StudioLanguage
) => [
  HomepageItem(S, context, language),
  PagesItem(S, context, language),
  S.divider(),
  ProjectsItem(S, language),
  JournalItem(S, language),
]

/**
 * Everything an editor works on: Settings, the content tree and any other
 * types. With a language, the content tree is filtered to it; Settings and
 * the other types have no language, so they are the same in every language.
 */
const allItems = (
  S: StructureBuilder,
  context: StructureResolverContext,
  language?: StudioLanguage
) => [
  SettingsItem(S),
  S.divider(),
  ...contentItems(S, context, language),
  ...S.documentTypeListItems().filter(
    item => !EXCLUDED_TYPES.has(String(item.getId()))
  ),
]

/** One root entry per language, each opening the whole content tree. */
const LanguageItem = (
  S: StructureBuilder,
  context: StructureResolverContext,
  language: StudioLanguage
) =>
  S.listItem()
    .title(language.title)
    .id(`language-${language.id}`)
    .icon(LuLanguages)
    .child(
      S.list()
        .title(languageTitle('Content', language))
        .id(`content-${language.id}`)
        .items(allItems(S, context, language))
    )

/**
 * With translations, the root only picks the language; everything else sits
 * under it. Without them, the root is the content list as before.
 */
const structure = (
  S: StructureBuilder,
  context: StructureResolverContext,
  { i18n = false }: StructureOptions = {}
) =>
  i18n
    ? S.list()
        .title('Language')
        .items(
          STUDIO_LANGUAGES.map(language => LanguageItem(S, context, language))
        )
    : S.list().title('Content').items(allItems(S, context))

export default structure

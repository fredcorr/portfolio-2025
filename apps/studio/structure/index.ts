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

/** One root entry per language, each opening the same filtered tree. */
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
        .title(language.title)
        .id(`content-${language.id}`)
        .items(contentItems(S, context, language))
    )

const structure = (
  S: StructureBuilder,
  context: StructureResolverContext,
  { i18n = false }: StructureOptions = {}
) =>
  S.list()
    .title('Content')
    .items([
      SettingsItem(S),
      S.divider(),
      ...(i18n
        ? STUDIO_LANGUAGES.map(language => LanguageItem(S, context, language))
        : contentItems(S, context)),
      ...S.documentTypeListItems().filter(
        item => !EXCLUDED_TYPES.has(String(item.getId()))
      ),
    ])

export default structure

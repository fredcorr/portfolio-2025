import type { StructureBuilder } from 'sanity/structure'
import type { StudioLanguage } from '../../constants'

/**
 * Helpers shared by the per-language structure items.
 *
 * Every item takes an optional language. Without one it lists all documents,
 * which is how workspaces without translations (prod, until its content is
 * migrated) see the structure. With one, every list is filtered to that
 * language and creates documents through that language's template.
 */

/**
 * GROQ API version for the structure's custom list filters. Structure warns
 * (and will later require one) when a list has a custom filter without it.
 */
export const STRUCTURE_API_VERSION = '2025-02-19'

/** Appends the language condition to a list filter when a language is set. */
export const withLanguageFilter = (
  filter: string,
  language?: StudioLanguage
): string => (language ? `${filter} && language == $language` : filter)

/** Query params for `withLanguageFilter`. */
export const languageParams = (
  params: Record<string, unknown>,
  language?: StudioLanguage
): Record<string, unknown> =>
  language ? { ...params, language: language.id } : params

/** Suffixes a pane title with the language, e.g. "Projects — Italiano". */
export const languageTitle = (title: string, language?: StudioLanguage) =>
  language ? `${title} — ${language.title}` : title

/**
 * "Create" options for a language-filtered list: the translation plugin's
 * per-language templates (`project-it`, …), so a document created from the
 * Italiano tree is Italian from the start.
 */
export const languageTemplates = (
  S: StructureBuilder,
  schemaTypes: readonly string[],
  language: StudioLanguage
) =>
  schemaTypes.map(schemaType =>
    S.initialValueTemplateItem(`${schemaType}-${language.id}`)
  )

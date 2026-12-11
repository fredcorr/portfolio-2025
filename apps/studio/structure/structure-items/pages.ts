import type {
  StructureBuilder,
  StructureResolverContext,
} from 'sanity/structure'
import { PageTypeName } from '@portfolio/types/base'
import { LuLayers } from 'react-icons/lu'
import { firstValueFrom } from 'rxjs'
import type { StudioLanguage } from '../../constants'
import {
  STRUCTURE_API_VERSION,
  languageParams,
  languageTemplates,
  languageTitle,
  withLanguageFilter,
} from './language'

export const PAGE_STRUCTURE_TYPES = new Set<string>([
  PageTypeName.Page as string,
  PageTypeName.AboutPage as string,
  PageTypeName.ContactPage as string,
])

const PagesItem = (
  S: StructureBuilder,
  context: StructureResolverContext,
  language?: StudioLanguage
) => {
  const types = Array.from(PAGE_STRUCTURE_TYPES)

  const list = S.documentList()
    .title(languageTitle('Pages', language))
    .filter(withLanguageFilter('_type in $types', language))
    .apiVersion(STRUCTURE_API_VERSION)
    .params(languageParams({ types }, language))
    // Pages mixes three document types, so each opened item resolves its own.
    .child(async documentId => {
      try {
        const schemaType = await firstValueFrom(
          context.documentStore.resolveTypeForDocument(documentId)
        )

        return S.document().schemaType(schemaType).documentId(documentId)
      } catch {
        return S.document().schemaType(PageTypeName.Page).documentId(documentId)
      }
    })

  return S.listItem()
    .title('Pages')
    .id('pages')
    .icon(LuLayers)
    .child(
      language
        ? list.initialValueTemplates(languageTemplates(S, types, language))
        : list
    )
}

export default PagesItem

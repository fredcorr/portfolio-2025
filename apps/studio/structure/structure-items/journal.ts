import type { StructureBuilder } from 'sanity/structure'
import { PageTypeName } from '@portfolio/types/base'
import { LuBookOpen } from 'react-icons/lu'
import type { StudioLanguage } from '../../constants'
import {
  STRUCTURE_API_VERSION,
  languageParams,
  languageTemplates,
  languageTitle,
  withLanguageFilter,
} from './language'

const JournalItem = (S: StructureBuilder, language?: StudioLanguage) => {
  const list = S.documentTypeList(PageTypeName.ArticlePage)
    .title(languageTitle('Journal', language))
    .filter(withLanguageFilter('_type == $type', language))
    .apiVersion(STRUCTURE_API_VERSION)
    .params(languageParams({ type: PageTypeName.ArticlePage }, language))

  return S.listItem()
    .title('Journal')
    .id(PageTypeName.ArticlePage)
    .icon(LuBookOpen)
    .child(
      language
        ? list.initialValueTemplates(
            languageTemplates(S, [PageTypeName.ArticlePage], language)
          )
        : list
    )
}

export default JournalItem

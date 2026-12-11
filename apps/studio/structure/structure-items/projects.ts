import type { StructureBuilder } from 'sanity/structure'
import { PageTypeName } from '@portfolio/types/base'
import { LuBriefcase } from 'react-icons/lu'
import type { StudioLanguage } from '../../constants'
import {
  STRUCTURE_API_VERSION,
  languageParams,
  languageTemplates,
  languageTitle,
  withLanguageFilter,
} from './language'

const ProjectsItem = (S: StructureBuilder, language?: StudioLanguage) => {
  const list = S.documentTypeList(PageTypeName.ProjectPage)
    .title(languageTitle('Projects', language))
    .filter(withLanguageFilter('_type == $type', language))
    .apiVersion(STRUCTURE_API_VERSION)
    .params(languageParams({ type: PageTypeName.ProjectPage }, language))

  return S.listItem()
    .title('Projects')
    .id(PageTypeName.ProjectPage)
    .icon(LuBriefcase)
    .child(
      language
        ? list.initialValueTemplates(
            languageTemplates(S, [PageTypeName.ProjectPage], language)
          )
        : list
    )
}

export default ProjectsItem

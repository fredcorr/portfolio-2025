import type {
  StructureBuilder,
  StructureResolverContext,
} from 'sanity/structure'
import { DEFAULT_LOCALE, PageTypeName } from '@portfolio/types/base'
import { LuHouse } from 'react-icons/lu'
import { map, type Observable } from 'rxjs'
import type { StudioLanguage } from '../../constants'
import { languageTitle } from './language'

/**
 * The English homepage is the singleton with the fixed id `homepage`. Other
 * languages are created from its Translations menu, which gives them
 * generated ids — so they are found by query rather than by id.
 */
const englishHomepage = (S: StructureBuilder) =>
  S.document()
    .schemaType(PageTypeName.HomePage)
    .documentId(PageTypeName.HomePage)

const DRAFT_PREFIX = 'drafts.'

const translatedHomepageId$ = (
  context: StructureResolverContext,
  language: StudioLanguage
): Observable<string | null> =>
  context.documentStore
    .listenQuery(
      '*[_type == $type && language == $language][0]._id',
      { type: PageTypeName.HomePage, language: language.id },
      {}
    )
    .pipe(
      map((id: unknown) =>
        typeof id === 'string' ? id.replace(DRAFT_PREFIX, '') : null
      )
    )

const translatedHomepage = (
  S: StructureBuilder,
  context: StructureResolverContext,
  language: StudioLanguage
) =>
  translatedHomepageId$(context, language).pipe(
    map(id =>
      id
        ? S.document().schemaType(PageTypeName.HomePage).documentId(id)
        : S.list()
            .title(languageTitle('Homepage', language))
            .items([
              S.listItem()
                .id(`${PageTypeName.HomePage}-${language.id}-missing`)
                .title(
                  `No ${language.title} homepage yet — open the English one and use Translations`
                )
                .child(englishHomepage(S)),
            ])
    )
  )

const HomepageItem = (
  S: StructureBuilder,
  context: StructureResolverContext,
  language?: StudioLanguage
) =>
  S.listItem()
    .title('Homepage')
    .id(PageTypeName.HomePage)
    .icon(LuHouse)
    .child(
      !language || language.id === DEFAULT_LOCALE
        ? englishHomepage(S)
        : () => translatedHomepage(S, context, language)
    )

export default HomepageItem

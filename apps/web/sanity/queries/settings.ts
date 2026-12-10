import groq from 'groq'
import { GlobalItemsType, PageTypeName } from '@portfolio/types/base'
import {
  LANGUAGE_FILTER,
  localeVersion,
  PROJECTS_INDEX_FILTER,
  PUBLISHED_FILTER,
} from './fragments'

export const SETTINGS_QUERY = groq`
  {
    "settings": *[_type == "${GlobalItemsType.Settings}"][0]{
      firstName,
      secondName,
      jobTitle,
      email,
      openForProjects,
      availabilityText,
      // Each nav page in the requested locale; an untranslated page is left
      // out of that locale's nav.
      "navigationItems": (navigationItems[]->${localeVersion})[
        defined(slug.current) &&
        ${PUBLISHED_FILTER}
      ]{
        _id,
        title,
        slug,
        // Which item gets the project-count badge, decided by the page it
        // links to rather than its label ("Projects" / "Progetti").
        "isProjectsIndex": ${PROJECTS_INDEX_FILTER}
      },
      // Internal links point to the page in the requested locale, like the
      // nav items above.
      socialLinks[]{
        name,
        url,
        "internal_ref": internal_ref->${localeVersion}{
          _id,
          title,
          slug
        }
      }
    },
    "projectCount": count(*[
      _type == "${PageTypeName.ProjectPage}" &&
      defined(slug.current) &&
      ${PUBLISHED_FILTER} &&
      ${LANGUAGE_FILTER}
    ])
  }
`

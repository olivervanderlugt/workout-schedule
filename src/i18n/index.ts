import { en, type Dictionary } from './en'
import { nl } from './nl'

export type Lang = 'en' | 'nl'
export type { Dictionary }

export const dictionaries: Record<Lang, Dictionary> = { en, nl }

/** A12: English by default; the toggle and its stored preference land with i18n in M7. */
export const defaultLang: Lang = 'en'

export function strings(lang: Lang = defaultLang): Dictionary {
  return dictionaries[lang]
}

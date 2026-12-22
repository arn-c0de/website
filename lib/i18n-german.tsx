'use client'

import { DE } from './i18n-de'
import { DictionaryContext } from './i18n'

/**
 * Hands the German strings to every I18nProvider below. Rendered by the
 * German root layout only, so the dictionary is a chunk of its own that the
 * English pages never ask for.
 */
export default function GermanDictionary({ children }: { children: React.ReactNode }) {
  return <DictionaryContext.Provider value={DE}>{children}</DictionaryContext.Provider>
}

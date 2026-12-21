import { csDictionary } from './cs';
import { enDictionary } from './en';
import type { CardArtMode, SupportedLanguage, TranslationDictionary } from './types';

export type { CardArtMode, SupportedLanguage, TranslationDictionary };

const DICTIONARIES: Record<SupportedLanguage, TranslationDictionary> = {
  cs: csDictionary,
  en: enDictionary,
};

export function getDictionary(language: SupportedLanguage): TranslationDictionary {
  return DICTIONARIES[language] ?? csDictionary;
}

import { uz } from './uz';
import { ru } from './ru';
import { en } from './en';

export type AppLanguage = 'uz' | 'ru' | 'en';
export const DEFAULT_LANGUAGE: AppLanguage = 'uz';

const dictionaries: Record<AppLanguage, Record<string, string>> = { uz, ru, en };

let currentLanguage: AppLanguage = DEFAULT_LANGUAGE;
let currentDict: Record<string, string> = dictionaries[DEFAULT_LANGUAGE];

export function applyLanguage(lang: AppLanguage | null | undefined) {
  if (lang && dictionaries[lang]) {
    currentLanguage = lang;
    currentDict = dictionaries[lang];
  }
}

export function t(key: string, fallback?: string): string {
  return currentDict[key] ?? fallback ?? key;
}

export function getLanguage(): AppLanguage {
  return currentLanguage;
}

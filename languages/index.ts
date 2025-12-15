/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { en } from './en';
import { es } from './es';
import { zh } from './zh';
import { hi } from './hi';
import { ru } from './ru';

export const languages = {
  en: 'English',
  es: 'Español',
  zh: '中文',
  hi: 'हिन्दी',
  ru: 'Русский',
};

export type LanguageCode = keyof typeof languages;

export const dictionaries: Record<LanguageCode, typeof en> = {
  en,
  es,
  zh,
  hi,
  ru,
};

export const getDictionary = (lang: string) => {
  return dictionaries[lang as LanguageCode] || dictionaries.en;
}
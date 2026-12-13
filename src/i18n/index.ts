import { getLocales } from 'expo-localization';
import { createContext, useContext } from 'react';
import { LANGS } from '@domain/types.ts';
import type { Lang } from '@domain/types.ts';
import da from '@i18n/da.json';
import de from '@i18n/de.json';
import en from '@i18n/en.json';
import pl from '@i18n/pl.json';

const dictionaries: Record<Lang, typeof en> = { en, de, pl, da };
export type Key = keyof typeof en;

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

export const deviceLang = (): Lang => {
  const code = getLocales()[0]?.languageCode;
  return isLang(code) ? code : 'en';
};

export const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} });

export function useT() {
  const { lang, setLang } = useContext(LangContext);
  return { lang, setLang, t: (key: Key) => dictionaries[lang][key] };
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ForceCountry, ForceNature } from '../types/ranks';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type AppLanguage,
  type TranslationKey,
} from './translations';

const STORAGE_LANG_KEY = 'postospt:lang';

interface I18nContextValue {
  lang: AppLanguage;
  locale: string;
  setLang: (next: AppLanguage) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  countryName: (code: ForceCountry) => string;
  natureLabel: (nature: ForceNature) => string;
}

function getInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'pt';
  try {
    const saved = window.localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'pt' || saved === 'en' || saved === 'es') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'pt';
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(getInitialLanguage);

  const setLang = useCallback((next: AppLanguage) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'pt' ? 'pt-PT' : lang;
    }
  }, [lang]);

  const locale = useMemo(
    () => LANGUAGE_OPTIONS.find((l) => l.code === lang)?.locale ?? 'pt-PT',
    [lang]
  );

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>): string => {
      const table = TRANSLATIONS[lang] ?? TRANSLATIONS.pt;
      let text = table[key] ?? TRANSLATIONS.pt[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        }
      }
      return text;
    },
    [lang]
  );

  const countryName = useCallback(
    (code: ForceCountry) => t(`common.country.${code}` as TranslationKey),
    [t]
  );

  const natureLabel = useCallback(
    (nature: ForceNature) => t(`common.nature.${nature}` as TranslationKey),
    [t]
  );

  const value = useMemo<I18nContextValue>(
    () => ({ lang, locale, setLang, t, countryName, natureLabel }),
    [lang, locale, setLang, t, countryName, natureLabel]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}

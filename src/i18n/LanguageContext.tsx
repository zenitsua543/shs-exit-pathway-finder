'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  TRANSLATIONS,
  type AppLanguage,
  type TranslationBundle,
} from './translations';

const LANG_STORAGE_KEY = 'shs_exit_mmdbcsi_lang';

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
  toggleLang: () => void;
  t: TranslationBundle;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: TRANSLATIONS.en,
});

function getStoredLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    return stored === 'fil' ? 'fil' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>('en');
  const hydratedRef = useRef(false);

  useEffect(() => {
    const stored = getStoredLanguage();
    hydratedRef.current = true;
    if (stored !== 'en') {
      setLangState(stored);
    }
  }, []);

  useEffect(() => {
    if (hydratedRef.current) {
      try {
        window.localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch {
        // Ignore storage write errors
      }
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang === 'fil' ? 'tl' : 'en';
    }
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang: (next) => setLangState(next),
      toggleLang: () => setLangState((prev) => (prev === 'en' ? 'fil' : 'en')),
      t: TRANSLATIONS[lang],
    }),
    [lang],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

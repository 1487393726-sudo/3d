'use client'

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { en } from './en'
import type { Locale, TFunction, Translations } from './types'
import { zh } from './zh'

const translations: Record<Locale, Translations> = { en, zh }

type I18nContextType = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: TFunction
}

const I18nContext = createContext<I18nContextType | null>(null)

const LOCALE_STORAGE_KEY = 'pascal-editor-locale'

function getNestedValue(obj: any, path: string): string {
  const keys = path.split('.')
  let result: any = obj
  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = result[key]
    } else {
      return path
    }
  }
  return typeof result === 'string' ? result : path
}

function createT(getT: (key: string) => string, translations: Translations): TFunction {
  const fn = (key: string) => getT(key) as string
  return Object.assign(fn, translations) as TFunction
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null
    if (stored && (stored === 'en' || stored === 'zh')) {
      setLocaleState(stored)
    } else {
      const browserLang = navigator.language.toLowerCase()
      if (browserLang.startsWith('zh')) {
        setLocaleState('zh')
      }
    }
  }, [])

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem(LOCALE_STORAGE_KEY, newLocale)
  }, [])

  const tFunction = useCallback(
    (key: string): string => getNestedValue(translations[locale], key),
    [locale],
  )

  const t = useMemo(() => createT(tFunction, translations[locale]), [tFunction, locale])

  const value: I18nContextType = {
    locale,
    setLocale,
    t,
  }

  if (!mounted) {
    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
  }

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return context
}

export { en, zh }

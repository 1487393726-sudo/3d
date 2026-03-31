'use client'

import { Agentation } from 'agentation'
import { I18nProvider } from '@pascal-app/editor/i18n'
import type { ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      {children}
      {process.env.NODE_ENV === 'development' && <Agentation />}
    </I18nProvider>
  )
}

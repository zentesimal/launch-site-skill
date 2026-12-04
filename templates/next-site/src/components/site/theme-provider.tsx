'use client'

import { site } from '@/config/site'
import { ThemeProvider as NextThemes } from 'next-themes'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes
      attribute="class"
      defaultTheme={site.look.defaultTheme}
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemes>
  )
}

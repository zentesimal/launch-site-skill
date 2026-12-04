import type { Metadata, Viewport } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { Analytics } from '@/components/site/analytics'
import { ExitPreview } from '@/components/site/exit-preview'
import { Footer } from '@/components/site/footer'
import { Header } from '@/components/site/header'
import { ThemeProvider } from '@/components/site/theme-provider'
import { ThemeStyle } from '@/components/site/theme-style'
import { site } from '@/config/site'
import { getContent } from '@/content'
import { getUi } from '@/content/ui'
import { isLocale, localeTag, locales } from '@/lib/i18n'
import { VisualEditing } from 'next-sanity/visual-editing'
import { fontVariables } from '../fonts'
import '../globals.css'

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

/** Fallbacks only: every page sets its own title, description, canonical and Open Graph card. */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  title: site.name
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: site.look.light.background },
    { media: '(prefers-color-scheme: dark)', color: site.look.dark.background }
  ]
}

export default async function SiteLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const content = getContent(locale)
  const ui = getUi(locale)
  const preview = (await draftMode()).isEnabled

  return (
    <html lang={localeTag(locale)} className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeStyle />
      </head>
      <body>
        <ThemeProvider>
          <a
            href="#content"
            className="focus:bg-card sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2"
          >
            {ui.skipToContent}
          </a>
          <Header locale={locale} content={content} ui={ui} />
          <main id="content">{children}</main>
          <Footer locale={locale} content={content} ui={ui} />
        </ThemeProvider>
        <Analytics cookies={ui.cookies} />
        {preview ? (
          <>
            <VisualEditing />
            <ExitPreview label={ui.preview.exit} />
          </>
        ) : null}
      </body>
    </html>
  )
}

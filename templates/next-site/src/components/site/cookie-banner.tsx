'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import type { UiMessages } from '@/content/ui/types'

const KEY = 'cookie-consent'
type Consent = 'granted' | 'denied' | null

function readConsent(): Consent {
  try {
    const value = window.localStorage.getItem(KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

/** Asks once; Google Analytics loads only after "Accept". */
export function CookieBanner({
  messages,
  gaId
}: {
  messages: UiMessages['cookies']
  gaId: string
}) {
  const [consent, setConsent] = useState<Consent | 'unknown'>('unknown')
  // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after hydration
  useEffect(() => setConsent(readConsent()), [])

  const choose = (value: 'granted' | 'denied') => {
    try {
      window.localStorage.setItem(KEY, value)
    } catch {}
    setConsent(value)
  }

  return (
    <>
      {consent === 'granted' ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}');`}
          </Script>
        </>
      ) : null}
      {consent === null ? (
        <div
          role="dialog"
          aria-live="polite"
          className="bg-card fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl flex-col gap-3 rounded-xl border p-4 text-sm shadow-xl sm:flex-row sm:items-center"
        >
          <p className="flex-1">{messages.message}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => choose('denied')}
              className="hover:bg-muted rounded-lg border px-3 py-2"
            >
              {messages.decline}
            </button>
            <button
              type="button"
              onClick={() => choose('granted')}
              className="bg-accent text-accent-foreground rounded-lg px-3 py-2 font-medium hover:opacity-90"
            >
              {messages.accept}
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}

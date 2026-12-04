import Script from 'next/script'
import { site } from '@/config/site'
import type { UiMessages } from '@/content/ui/types'
import { Analytics as VercelAnalytics } from '@vercel/analytics/next'
import { CookieBanner } from './cookie-banner'

/**
 * Analytics from `analytics` in site.config.json:
 * - none (default): nothing is loaded.
 * - vercel: Vercel Web Analytics, cookieless (turn it on in the Vercel project too).
 * - plausible: Plausible, cookieless; `id` is your domain as set up in Plausible.
 * - ga4: Google Analytics 4 (`id` = G-XXXX); uses cookies, so it loads only after the visitor accepts the banner.
 */
export function Analytics({ cookies }: { cookies: UiMessages['cookies'] }) {
  const { provider, id } = site.analytics
  if (provider === 'vercel') return <VercelAnalytics />
  if (provider === 'plausible' && id)
    return (
      <Script
        defer
        data-domain={id}
        src="https://plausible.io/js/script.js"
        strategy="afterInteractive"
      />
    )
  if (provider === 'ga4' && id) return <CookieBanner messages={cookies} gaId={id} />
  return null
}

import Link from 'next/link'
import { creditUrl, site } from '@/config/site'
import type { SiteContent } from '@/content/types'
import type { UiMessages } from '@/content/ui/types'
import { type Locale, localePath } from '@/lib/i18n'
import { localizeHref } from '@/lib/routes'
import { Logo } from './logo'

const SOCIAL_LABELS: Record<string, string> = {
  x: 'X',
  instagram: 'Instagram',
  github: 'GitHub',
  linkedin: 'LinkedIn',
  youtube: 'YouTube'
}

export function Footer({
  locale,
  content,
  ui
}: {
  locale: Locale
  content: SiteContent
  ui: UiMessages
}) {
  const socials = Object.entries(site.socials).filter(([, url]) => !!url)
  return (
    <footer className="bg-muted/40 mt-24 border-t">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <Logo href={localePath('/', locale)} />
          <p className="text-muted-foreground max-w-xs text-sm">{content.tagline}</p>
          {socials.length ? (
            <ul className="flex flex-wrap gap-3 text-sm">
              {socials.map(([key, url]) => (
                <li key={key}>
                  <a
                    href={url}
                    rel="me noopener"
                    target="_blank"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {SOCIAL_LABELS[key] ?? key}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {content.footer.columns.map((column) => (
          <div key={column.title}>
            <h2 className="mb-3 font-sans text-sm font-semibold tracking-normal">{column.title}</h2>
            <ul className="space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={localizeHref(link.href, locale)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-page text-muted-foreground flex flex-col gap-2 border-t py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {site.legalName || site.name}. {ui.footer.rights}
          {content.footer.note ? ` ${content.footer.note}` : ''}
        </p>
        {site.credit ? (
          <a href={creditUrl} className="hover:text-foreground">
            {ui.footer.credit}
          </a>
        ) : null}
      </div>
    </footer>
  )
}

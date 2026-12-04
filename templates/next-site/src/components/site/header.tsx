import Link from 'next/link'
import type { SiteContent } from '@/content/types'
import type { UiMessages } from '@/content/ui/types'
import { type Locale, localePath } from '@/lib/i18n'
import { localizeHref } from '@/lib/routes'
import { Menu, X } from 'lucide-react'
import { LocaleSwitcher } from './locale-switcher'
import { Logo } from './logo'
import { ThemeSwitcher } from './theme-switcher'

export function Header({
  locale,
  content,
  ui
}: {
  locale: Locale
  content: SiteContent
  ui: UiMessages
}) {
  const { links, cta } = content.nav
  return (
    <header className="bg-background/85 supports-[backdrop-filter]:bg-background/70 sticky top-0 z-40 border-b backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo href={localePath('/', locale)} />

        <nav aria-label={ui.a11y.mainNav} className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href + link.label}
              href={localizeHref(link.href, locale)}
              className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg px-3 py-2 text-sm transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <LocaleSwitcher locale={locale} label={ui.language} />
          <ThemeSwitcher labels={ui.theme} />
          {cta ? (
            <Link
              href={localizeHref(cta.href, locale)}
              className="bg-accent text-accent-foreground ml-2 hidden rounded-lg px-4 py-2 text-sm font-medium transition hover:opacity-90 sm:inline-flex"
            >
              {cta.label}
            </Link>
          ) : null}

          <details className="group relative md:hidden">
            <summary
              className="hover:bg-muted flex size-9 cursor-pointer list-none items-center justify-center rounded-lg [&::-webkit-details-marker]:hidden"
              aria-label={ui.menu}
            >
              <Menu className="size-5 group-open:hidden" aria-hidden />
              <X className="hidden size-5 group-open:block" aria-hidden />
            </summary>
            <nav
              aria-label={ui.a11y.mobileNav}
              className="bg-background fixed inset-x-0 top-16 border-b px-4 pb-6 pt-2 shadow-lg"
            >
              <ul className="flex flex-col">
                {links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={localizeHref(link.href, locale)}
                      className="hover:bg-muted block rounded-lg px-3 py-3 text-base"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              {cta ? (
                <Link
                  href={localizeHref(cta.href, locale)}
                  className="bg-accent text-accent-foreground mt-3 flex justify-center rounded-lg px-4 py-3 font-medium"
                >
                  {cta.label}
                </Link>
              ) : null}
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}

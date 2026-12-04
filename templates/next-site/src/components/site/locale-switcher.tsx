'use client'

import { usePathname } from 'next/navigation'
import { type Locale, localeLabel, localePath, locales, stripLocalePrefix } from '@/lib/i18n'
import { Globe } from 'lucide-react'

/** Links to the same page in every language. Hidden when the site has one language. */
export function LocaleSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() || '/'
  if (locales.length < 2) return null
  const neutral = stripLocalePrefix(pathname)

  return (
    <details className="group relative">
      <summary
        className="text-muted-foreground hover:bg-muted hover:text-foreground flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 text-sm transition [&::-webkit-details-marker]:hidden"
        aria-label={label}
      >
        <Globe className="size-4" aria-hidden />
        <span className="uppercase">{locale}</span>
      </summary>
      <ul className="bg-card absolute right-0 z-50 mt-2 min-w-40 rounded-xl border p-1 shadow-lg">
        {locales.map((l) => (
          <li key={l}>
            <a
              href={localePath(neutral, l)}
              hrefLang={l}
              lang={l}
              aria-current={l === locale ? 'true' : undefined}
              className="hover:bg-muted block rounded-lg px-3 py-2 text-sm aria-[current=true]:font-semibold"
            >
              {localeLabel(l)}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}

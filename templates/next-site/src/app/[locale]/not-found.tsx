'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getUi } from '@/content/ui'
import { localeFromPathname, localePath } from '@/lib/i18n'

/** Client component so the 404 never makes the other pages dynamic; the language comes from the URL. */
export default function NotFound() {
  const locale = localeFromPathname(usePathname() || '/')
  const ui = getUi(locale)
  return (
    <section className="container-page flex min-h-[50vh] flex-col items-center justify-center py-24 text-center">
      <p className="text-accent text-sm font-semibold">404</p>
      <h1 className="mt-2 text-4xl font-semibold">{ui.notFound.title}</h1>
      <p className="text-muted-foreground mt-4">{ui.notFound.body}</p>
      <Link
        href={localePath('/', locale)}
        className="bg-accent text-accent-foreground mt-8 rounded-lg px-5 py-3 text-sm font-medium"
      >
        {ui.notFound.back}
      </Link>
    </section>
  )
}

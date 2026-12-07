import { type NextFetchEvent, type NextRequest, NextResponse } from 'next/server'
import { defaultLocale, isLocale } from '@/lib/i18n'
import { findRedirect } from '@/lib/sanity/redirects'

/**
 * Runs before every page:
 * 1. Redirects from Sanity `redirect` documents (a published slug that changed).
 * 2. Languages: `/es/...` is served as is; `/en/...` (the default language) redirects to the bare
 *    path; everything else is served from the default language without changing the URL.
 * The locale comes from the URL only, never from the browser. Pages read it from the `[locale]`
 * segment, which keeps them static; reading it from a request header would make every page
 * render on each request.
 */
export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname, search } = request.nextUrl

  const redirect = await findRedirect(pathname, (promise) => event.waitUntil(promise))
  if (redirect) {
    return NextResponse.redirect(
      new URL(redirect.toPath + search, request.url),
      redirect.permanent === false ? 307 : 308
    )
  }

  const first = pathname.split('/')[1]

  if (first === defaultLocale) {
    const bare = pathname.slice(defaultLocale.length + 1) || '/'
    return NextResponse.redirect(new URL(bare + search, request.url), 308)
  }
  if (isLocale(first)) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  // Everything except Next internals, the Studio, API routes, generated images and files.
  // The launch-site skill rewrites `studio` here when you rename the Studio route.
  matcher: [
    '/((?!_next/|api/|studio|og|icon|apple-icon|sitemap\\.xml|robots\\.txt|llms\\.txt|llms-full\\.txt|manifest\\.webmanifest|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|txt|woff2?|ttf|mp4|pdf)$).*)'
  ]
}

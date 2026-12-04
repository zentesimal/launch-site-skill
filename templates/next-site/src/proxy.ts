import { type NextRequest, NextResponse } from 'next/server'
import { defaultLocale, isLocale, localeFromPathname } from '@/lib/i18n'
import { findRedirect } from '@/lib/sanity/redirects'

/**
 * Runs before every page:
 * 1. Redirects from Sanity `redirect` documents (a published slug that changed).
 * 2. Languages: `/es/...` is served as is; `/en/...` (the default language) redirects to the bare
 *    path; everything else is served from the default language without changing the URL.
 * The locale comes from the URL only, never from the browser.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  const redirect = await findRedirect(pathname)
  if (redirect) {
    return NextResponse.redirect(
      new URL(redirect.toPath + search, request.url),
      redirect.permanent === false ? 307 : 308
    )
  }

  const first = pathname.split('/')[1]
  const headers = new Headers(request.headers)
  headers.set('x-locale', localeFromPathname(pathname))

  if (first === defaultLocale) {
    const bare = pathname.slice(defaultLocale.length + 1) || '/'
    return NextResponse.redirect(new URL(bare + search, request.url), 308)
  }
  if (isLocale(first)) return NextResponse.next({ request: { headers } })

  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url, { request: { headers } })
}

export const config = {
  // Everything except Next internals, the Studio, API routes, generated images and files.
  // The launch-site skill rewrites `studio` here when you rename the Studio route.
  matcher: [
    '/((?!_next/|api/|studio|og|icon|apple-icon|sitemap\\.xml|robots\\.txt|llms\\.txt|llms-full\\.txt|manifest\\.webmanifest|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|txt|woff2?|ttf|mp4|pdf)$).*)'
  ]
}

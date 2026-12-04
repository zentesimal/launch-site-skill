import { revalidatePath, revalidateTag } from 'next/cache'
import { type NextRequest, NextResponse } from 'next/server'
import { clearRedirectCache } from '@/lib/sanity/redirects'
import { parseBody } from 'next-sanity/webhook'

type Payload = { _type?: string; slug?: { current?: string } | string; language?: string }

/**
 * Called by the Sanity webhook on every create, update and delete of the site's document types
 * (set up by the launch-site skill; projection {_type, slug, language}). Clears the cache for the
 * document's type and slug, so lists, the article, the sitemap, RSS and llms.txt refresh at once.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret)
    return NextResponse.json({ error: 'SANITY_REVALIDATE_SECRET is not set' }, { status: 503 })

  try {
    // `true` waits a moment so the Sanity CDN has the new version before we refetch
    const { isValidSignature, body } = await parseBody<Payload>(request, secret, true)
    if (!isValidSignature) return NextResponse.json({ error: 'invalid signature' }, { status: 401 })
    if (!body?._type) return NextResponse.json({ error: 'missing _type' }, { status: 400 })

    const slug = typeof body.slug === 'string' ? body.slug : body.slug?.current
    const tags = [body._type, ...(slug ? [`${body._type}:${slug}`] : []), 'sitemap', 'llms']
    for (const tag of tags) revalidateTag(tag, { expire: 0 })
    if (body._type === 'redirect') clearRedirectCache()
    // sitemap.xml and robots are static files once built: refresh the sitemap path too
    revalidatePath('/sitemap.xml')

    return NextResponse.json({ revalidated: tags })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

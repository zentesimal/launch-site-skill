import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'
import { site } from '@/config/site'
import { logoDataUrl, ogFonts } from '@/lib/og-assets'

/**
 * The social card for every page without its own picture: `/og?title=…&kicker=…&v=…`, 1200×630, in
 * your colours, fonts and logo. `v` changes with the name, look and logo (see `ogCardUrl`), so the
 * card is cached for a year by browsers, Vercel's CDN and the platforms that fetch it. Fonts come
 * from Google Fonts; for scripts they lack (CJK, Arabic…) pass your own font file in `fonts`.
 */
export async function GET(request: NextRequest) {
  const title = (request.nextUrl.searchParams.get('title') || site.name).slice(0, 140)
  const kicker = request.nextUrl.searchParams.get('kicker')?.slice(0, 40)
  const look = site.look.dark
  const domain = new URL(site.url).host
  const [logo, fonts] = await Promise.all([logoDataUrl(request.nextUrl.origin), ogFonts()])
  // the renderer fails on an explicit `fontFamily: undefined`, so the key is left out without fonts
  const family = (name: string) => (fonts.some((f) => f.name === name) ? { fontFamily: name } : {})
  const body = family('Body')
  const heading = fonts.some((f) => f.name === 'Heading') ? family('Heading') : body

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 72px',
        background: look.background,
        color: look.foreground,
        ...body,
        backgroundImage: `radial-gradient(circle at 85% 0%, ${look.accentSoft}, transparent 55%)`
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontSize: 30,
          fontWeight: 700,
          ...heading
        }}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- rendered to PNG, not a page
          <img src={logo} alt="" width={56} height={56} style={{ objectFit: 'contain' }} />
        ) : (
          <div
            style={{
              display: 'flex',
              width: 56,
              height: 56,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              background: look.accent,
              color: look.accentForeground,
              fontSize: 32
            }}
          >
            {site.name.charAt(0).toUpperCase()}
          </div>
        )}
        {site.name}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {kicker ? (
          <div
            style={{
              display: 'flex',
              fontSize: 26,
              color: look.accent,
              textTransform: 'uppercase',
              letterSpacing: 2
            }}
          >
            {kicker}
          </div>
        ) : null}
        <div
          style={{
            display: 'flex',
            fontSize: title.length > 70 ? 56 : 68,
            fontWeight: 700,
            ...heading,
            lineHeight: 1.1,
            letterSpacing: -1
          }}
        >
          {title}
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 24, color: look.mutedForeground }}>{domain}</div>
    </div>,
    {
      width: 1200,
      height: 630,
      // an empty list would replace the renderer's built-in font, so it is only passed with fonts
      ...(fonts.length ? { fonts } : {}),
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
        'CDN-Cache-Control': 'public, max-age=31536000, immutable'
      }
    }
  )
}

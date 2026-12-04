import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'
import { site } from '@/config/site'

/**
 * The social card for every page without its own picture: `/og?title=…&kicker=…`, 1200×630,
 * in your accent colours. Uses the default font of `next/og`; for scripts it lacks (CJK, Arabic…)
 * pass your own font file in `fonts`.
 */
export async function GET(request: NextRequest) {
  const title = (request.nextUrl.searchParams.get('title') || site.name).slice(0, 140)
  const kicker = request.nextUrl.searchParams.get('kicker')?.slice(0, 40)
  const look = site.look.dark
  const domain = new URL(site.url).host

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
        backgroundImage: `radial-gradient(circle at 85% 0%, ${look.accentSoft}, transparent 55%)`
      }}
    >
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600 }}
      >
        <div
          style={{
            display: 'flex',
            width: 52,
            height: 52,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            background: look.accent,
            color: look.accentForeground,
            fontSize: 30,
            fontWeight: 700
          }}
        >
          {site.name.charAt(0).toUpperCase()}
        </div>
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
            lineHeight: 1.1,
            letterSpacing: -1
          }}
        >
          {title}
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 24, color: look.mutedForeground }}>{domain}</div>
    </div>,
    { width: 1200, height: 630 }
  )
}

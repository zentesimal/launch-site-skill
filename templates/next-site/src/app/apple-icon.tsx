import { ImageResponse } from 'next/og'
import { site } from '@/config/site'

/** Apple touch icon, same as icon.tsx at 180×180. Put an apple-icon.png in src/app/ to use your own. */
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: site.look.light.accent,
        color: site.look.light.accentForeground,
        fontSize: 110,
        fontWeight: 700,
        borderRadius: 0
      }}
    >
      {site.name.charAt(0).toUpperCase()}
    </div>,
    size
  )
}

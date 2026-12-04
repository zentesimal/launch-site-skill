import { ImageResponse } from 'next/og'
import { site } from '@/config/site'

/** Favicon: the first letter of the name on the accent colour. Put an icon.png in src/app/ to use your own instead. */
export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

export default function Icon() {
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
        fontSize: 40,
        fontWeight: 700,
        borderRadius: 14
      }}
    >
      {site.name.charAt(0).toUpperCase()}
    </div>,
    size
  )
}

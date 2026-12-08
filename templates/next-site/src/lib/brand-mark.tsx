import { site } from '@/config/site'
import { logoDataUrl } from './og-assets'

/**
 * The square mark for favicons: the logo on a plain background when there is one, else the first
 * letter of the name on the accent colour. Rendered at build time, when public/ is on disk.
 */
export async function BrandMark({ size, radius }: { size: number; radius: number }) {
  const logo = await logoDataUrl()
  const inner = radius ? size : Math.round(size * 0.78)
  if (logo)
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: radius ? 'transparent' : site.look.light.background
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered to PNG, not a page */}
        <img src={logo} alt="" width={inner} height={inner} style={{ objectFit: 'contain' }} />
      </div>
    )
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: site.look.light.accent,
        color: site.look.light.accentForeground,
        fontSize: Math.round(size * 0.62),
        fontWeight: 700,
        borderRadius: radius
      }}
    >
      {site.name.charAt(0).toUpperCase()}
    </div>
  )
}

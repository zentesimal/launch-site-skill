import { ImageResponse } from 'next/og'
import { BrandMark } from '@/lib/brand-mark'

/** Favicon: your logo (`logo` in site.config.json), or the first letter of the name on the accent colour. Put an icon.png in src/app/ to use your own instead. */
export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

export default async function Icon() {
  return new ImageResponse(await BrandMark({ size: 64, radius: 14 }), size)
}

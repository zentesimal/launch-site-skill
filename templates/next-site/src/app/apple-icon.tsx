import { ImageResponse } from 'next/og'
import { BrandMark } from '@/lib/brand-mark'

/** Apple touch icon, like icon.tsx at 180×180 on a solid background (iOS adds the corners). Put an apple-icon.png in src/app/ to use your own. */
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default async function AppleIcon() {
  return new ImageResponse(await BrandMark({ size: 180, radius: 0 }), size)
}

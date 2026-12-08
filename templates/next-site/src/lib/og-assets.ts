import { site } from '@/config/site'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const MIME: Record<string, string> = {
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg'
}

const toDataUrl = (bytes: ArrayBuffer | Uint8Array, mime: string) =>
  `data:${mime};base64,${Buffer.from(bytes as ArrayBuffer).toString('base64')}`

/**
 * The logo as a data URL for generated images (social card, favicons), or null without one.
 * Read from public/ when the file is on disk (at build time, and in `next dev`); otherwise fetched
 * from the site itself, because public/ isn't bundled with server functions on Vercel. WebP isn't
 * supported by the image renderer, so a .webp logo falls back to the letter.
 */
export async function logoDataUrl(origin?: string): Promise<string | null> {
  if (!site.logo) return null
  const mime = MIME[site.logo.split('.').pop()?.toLowerCase() ?? '']
  if (!mime) return null
  try {
    return toDataUrl(await readFile(join(process.cwd(), 'public', site.logo)), mime)
  } catch {}
  if (!origin) return null
  try {
    const res = await fetch(new URL(site.logo, origin))
    if (res.ok) return toDataUrl(await res.arrayBuffer(), mime)
  } catch {}
  return null
}

type OgFont = { name: string; data: ArrayBuffer; weight: 400 | 700; style: 'normal' }

const fontCache = new Map<string, Promise<ArrayBuffer | null>>()

/** A Google font as TTF (what the image renderer reads). Null when offline or unknown. */
function googleFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  const key = `${family}:${weight}`
  if (!fontCache.has(key))
    fontCache.set(
      key,
      (async () => {
        try {
          const css = await fetch(
            `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}`
          ).then((r) => (r.ok ? r.text() : ''))
          const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
          if (!url) return null
          const res = await fetch(url)
          return res.ok ? await res.arrayBuffer() : null
        } catch {
          return null
        }
      })()
    )
  return fontCache.get(key)!
}

/**
 * The site's fonts for generated images: the body font at 400 and the heading font (or the body
 * font) at 700. Empty with `"system"` fonts or offline; the renderer then uses its own font.
 */
export async function ogFonts(): Promise<OgFont[]> {
  const body = site.look.fonts.body
  if (!body || body === 'system') return []
  const heading = site.look.fonts.heading || body
  const [regular, bold] = await Promise.all([googleFont(body, 400), googleFont(heading, 700)])
  const fonts: OgFont[] = []
  if (regular) fonts.push({ name: 'Body', data: regular, weight: 400, style: 'normal' })
  if (bold) fonts.push({ name: 'Heading', data: bold, weight: 700, style: 'normal' })
  return fonts
}

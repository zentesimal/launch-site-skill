import { type SanityImageSource, createImageUrlBuilder } from '@sanity/image-url'
import { getSanityEnv } from './env'

export type SanityImage = SanityImageSource & { alt?: string; asset?: { _ref?: string } }

/** A Sanity image URL at a given width (and height for crops), or null without an image or a project. */
export function imageUrl(
  source: SanityImage | null | undefined,
  width: number,
  height?: number
): string | null {
  const env = getSanityEnv()
  if (!env || !source?.asset) return null
  let builder = createImageUrlBuilder({ projectId: env.projectId, dataset: env.dataset })
    .image(source)
    .width(width)
    .auto('format')
    .fit(height ? 'crop' : 'max')
  if (height) builder = builder.height(height)
  return builder.url()
}

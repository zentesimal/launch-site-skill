import type { PortableTextBlock } from 'next-sanity'
import { type Locale, localeTag } from './i18n'

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function formatDate(value: string | undefined, locale: Locale): string {
  if (!value) return ''
  return new Intl.DateTimeFormat(localeTag(locale), { dateStyle: 'long' }).format(new Date(value))
}

/** Plain text of Portable Text blocks (paragraphs, headings, lists). */
export function toPlainText(blocks: PortableTextBlock[] | undefined): string {
  if (!blocks) return ''
  return blocks
    .map((block) =>
      block._type === 'block' && Array.isArray(block.children)
        ? (block.children as { text?: string }[]).map((child) => child.text ?? '').join('')
        : ''
    )
    .filter(Boolean)
    .join('\n\n')
}

export function readingMinutes(blocks: PortableTextBlock[] | undefined): number {
  const words = toPlainText(blocks).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

/** Stable anchor id for a heading. */
export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
}

/** H2 headings of a body, for the table of contents. */
export function headings(blocks: PortableTextBlock[] | undefined): { id: string; text: string }[] {
  if (!blocks) return []
  return blocks
    .filter((block) => block._type === 'block' && block.style === 'h2')
    .map((block) => {
      const text = ((block.children as { text?: string }[]) ?? []).map((c) => c.text ?? '').join('')
      return { id: slugify(text), text }
    })
    .filter((h) => h.text)
}

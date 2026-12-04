import Image from 'next/image'
import { type SanityImage, imageUrl } from '@/lib/sanity/image'
import { cn, slugify } from '@/lib/utils'
import { PortableText, type PortableTextComponents } from '@portabletext/react'
import type { PortableTextBlock } from 'next-sanity'

type Callout = { tone?: 'info' | 'success' | 'warning'; text: string; href?: string }
type Quote = { text: string; attribution?: string }
type Cta = { label: string; href: string }
type Embed = { url: string; title?: string }
type Cell = { value?: PortableTextBlock[] }
type Table = { headerRows?: number; rows?: { _key?: string; cells?: Cell[] }[] }

function youtubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
  return match ? match[1] : null
}

const blockText = (children: unknown) =>
  Array.isArray(children)
    ? children.map((c) => (typeof c === 'string' ? c : '')).join('')
    : String(children ?? '')

const cellComponents: PortableTextComponents = {
  block: { normal: ({ children }) => <>{children}</> },
  marks: {
    link: ({ children, value }) => <a href={(value as { href?: string })?.href}>{children}</a>
  }
}

/**
 * Renders article bodies: headings with anchors, lists, links, images with alt text, and the
 * callout, quote, cta, embed and table blocks the blog and help-center schemas define.
 */
export const components: PortableTextComponents = {
  block: {
    h2: ({ children, value }) => {
      const text = ((value.children as { text?: string }[]) ?? []).map((c) => c.text ?? '').join('')
      return <h2 id={slugify(text || blockText(children))}>{children}</h2>
    },
    h3: ({ children }) => <h3>{children}</h3>
  },
  marks: {
    link: ({ children, value }) => {
      const href = (value as { href?: string })?.href ?? '#'
      const external = /^https?:\/\//.test(href)
      return (
        <a href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
          {children}
        </a>
      )
    }
  },
  types: {
    image: ({ value }: { value: SanityImage & { alt?: string } }) => {
      const src = imageUrl(value, 1400)
      if (!src) return null
      return (
        <figure>
          <Image
            src={src}
            alt={value.alt ?? ''}
            width={1400}
            height={788}
            className="h-auto w-full rounded-xl border"
          />
        </figure>
      )
    },
    callout: ({ value }: { value: Callout }) => (
      <aside
        className={cn(
          'not-prose my-6 rounded-xl border-l-4 p-4',
          value.tone === 'warning'
            ? 'border-warning bg-warning-soft'
            : value.tone === 'success'
              ? 'border-success bg-success-soft'
              : 'border-accent bg-accent-soft'
        )}
      >
        <p className="whitespace-pre-line">{value.text}</p>
        {value.href ? (
          <a href={value.href} className="text-accent mt-2 inline-block font-medium underline">
            {value.href}
          </a>
        ) : null}
      </aside>
    ),
    quote: ({ value }: { value: Quote }) => (
      <figure>
        <blockquote>
          <p>{value.text}</p>
        </blockquote>
        {value.attribution ? <figcaption>— {value.attribution}</figcaption> : null}
      </figure>
    ),
    cta: ({ value }: { value: Cta }) => (
      <p className="not-prose my-8">
        <a
          href={value.href}
          className="bg-accent text-accent-foreground inline-flex rounded-lg px-5 py-3 text-sm font-medium no-underline hover:opacity-90"
        >
          {value.label}
        </a>
      </p>
    ),
    embed: ({ value }: { value: Embed }) => {
      const id = youtubeId(value.url)
      if (id)
        return (
          <div className="not-prose my-8 aspect-video overflow-hidden rounded-xl border">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}`}
              title={value.title ?? value.url}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="size-full"
            />
          </div>
        )
      return (
        <p>
          <a href={value.url} target="_blank" rel="noopener">
            {value.title ?? value.url}
          </a>
        </p>
      )
    },
    table: ({ value }: { value: Table }) => {
      const rows = value.rows ?? []
      const head = rows.slice(0, value.headerRows ?? 1)
      const body = rows.slice(value.headerRows ?? 1)
      const renderCell = (cell: Cell) => (
        <PortableText value={cell.value ?? []} components={cellComponents} />
      )
      return (
        <div className="not-prose my-8 overflow-x-auto rounded-xl border">
          <table className="w-full text-left text-sm">
            {head.length ? (
              <thead className="bg-muted">
                {head.map((row, r) => (
                  <tr key={row._key ?? r}>
                    {(row.cells ?? []).map((cell, c) => (
                      <th key={c} className="px-4 py-3 font-semibold">
                        {renderCell(cell)}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
            ) : null}
            <tbody className="divide-y">
              {body.map((row, r) => (
                <tr key={row._key ?? r}>
                  {(row.cells ?? []).map((cell, c) => (
                    <td key={c} className="px-4 py-3 align-top">
                      {renderCell(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
  }
}

export function Body({ value }: { value: PortableTextBlock[] | undefined }) {
  if (!value?.length) return null
  return (
    <div className="prose prose-site prose-headings:font-semibold prose-a:underline-offset-2 prose-img:rounded-xl max-w-none">
      <PortableText value={value} components={components} />
    </div>
  )
}

import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { Body } from '@/components/content/portable-text'
import { EmptyState } from '@/components/site/empty-state'
import { site } from '@/config/site'
import { getContent } from '@/content'
import { getUi } from '@/content/ui'
import { langParams } from '@/lib/content-params'
import { buildMetadata } from '@/lib/metadata'
import { sanityFetch } from '@/lib/sanity/fetch'
import { CHANGELOG_QUERY } from '@/lib/sanity/queries'
import type { ChangelogEntry } from '@/lib/sanity/types'
import { cn, formatDate } from '@/lib/utils'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const ui = getUi(locale)
  const sectionMeta = getContent(locale).sectionMeta?.changelog
  return buildMetadata(locale, {
    title: sectionMeta?.title ?? `${ui.changelog.title} · ${site.name}`,
    description: sectionMeta?.description ?? ui.changelog.description,
    path: `/${site.routes.changelog}`,
    kicker: ui.changelog.title
  })
}

export default async function ChangelogPage({ params }: Props) {
  const { locale } = await params
  if (!site.sections.changelog) notFound()
  const ui = getUi(locale)
  const preview = (await draftMode()).isEnabled
  const entries = await sanityFetch<ChangelogEntry[]>(
    { query: CHANGELOG_QUERY, params: langParams(locale), tags: ['changelogEntry'], preview },
    []
  )

  return (
    <section className="container-page max-w-3xl py-16">
      <header className="mb-12">
        <h1 className="text-4xl font-semibold">{ui.changelog.title}</h1>
        <p className="text-muted-foreground mt-3 text-lg">{ui.changelog.description}</p>
      </header>
      {entries.length ? (
        <ol className="space-y-14 border-l pl-6 sm:pl-8">
          {entries.map((entry) => (
            <li key={entry._id} id={entry.slug} className="relative">
              <span
                aria-hidden
                className="bg-accent ring-background absolute -left-[1.85rem] top-2 size-3 rounded-full ring-4 sm:-left-[2.35rem]"
              />
              <p className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
                <time dateTime={entry.date}>{formatDate(entry.date, locale)}</time>
                {entry.version ? (
                  <span className="rounded-md border px-1.5 font-mono text-xs">
                    {entry.version}
                  </span>
                ) : null}
                {entry.kind ? (
                  <span
                    className={cn(
                      'rounded-md px-1.5 text-xs font-medium',
                      entry.kind === 'new' && 'bg-accent-soft text-accent',
                      entry.kind === 'improved' && 'bg-success-soft text-success',
                      entry.kind === 'fixed' && 'bg-warning-soft text-warning'
                    )}
                  >
                    {ui.changelog.kinds[entry.kind]}
                  </span>
                ) : null}
              </p>
              <h2 className="mt-2 text-2xl font-semibold">
                <a href={`#${entry.slug}`} className="hover:text-accent">
                  {entry.title}
                </a>
              </h2>
              {entry.summary ? <p className="text-muted-foreground mt-2">{entry.summary}</p> : null}
              <div className="mt-4">
                <Body value={entry.body} />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState message={ui.changelog.empty} />
      )}
    </section>
  )
}

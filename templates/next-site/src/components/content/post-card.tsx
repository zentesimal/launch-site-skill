import Image from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/lib/i18n'
import { paths } from '@/lib/routes'
import { imageUrl } from '@/lib/sanity/image'
import type { PostSummary } from '@/lib/sanity/types'
import { formatDate } from '@/lib/utils'

export function PostCard({ post, locale }: { post: PostSummary; locale: Locale }) {
  const cover = imageUrl(post.coverImage, 800, 450)
  return (
    <article className="bg-card group relative flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-lg">
      {cover ? (
        <Image
          src={cover}
          alt={post.coverImage?.alt ?? ''}
          width={800}
          height={450}
          className="aspect-video w-full object-cover"
        />
      ) : (
        <div
          aria-hidden
          className="aspect-video w-full bg-[linear-gradient(135deg,var(--accent-soft),var(--muted))]"
        />
      )}
      <div className="flex flex-1 flex-col p-6">
        <h2 className="text-xl font-semibold">
          <Link
            href={paths.post(locale, post.slug)}
            className="group-hover:text-accent after:absolute after:inset-0"
          >
            {post.title}
          </Link>
        </h2>
        {post.excerpt ? (
          <p className="text-muted-foreground mt-2 line-clamp-3">{post.excerpt}</p>
        ) : null}
        <p className="text-muted-foreground mt-auto pt-4 text-sm">
          {[post.author?.name, formatDate(post.publishedAt, locale)].filter(Boolean).join(' · ')}
        </p>
      </div>
    </article>
  )
}

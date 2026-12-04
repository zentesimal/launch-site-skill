import Image from 'next/image'
import Link from 'next/link'
import { site } from '@/config/site'

/** The logo from site.config.json (`logo`, a file in public/), or the name as a wordmark. */
export function Logo({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="font-display flex items-center gap-2 text-lg font-semibold tracking-tight"
    >
      {site.logo ? (
        <Image
          src={site.logo}
          alt=""
          width={28}
          height={28}
          className="size-7 rounded-md object-contain"
          priority
        />
      ) : (
        <span
          aria-hidden
          className="bg-accent text-accent-foreground flex size-7 items-center justify-center rounded-lg text-sm font-bold"
        >
          {site.name.charAt(0).toUpperCase()}
        </span>
      )}
      <span>{site.name}</span>
    </Link>
  )
}

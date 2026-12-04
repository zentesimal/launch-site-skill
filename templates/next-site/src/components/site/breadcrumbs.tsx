import Link from 'next/link'

export function Breadcrumbs({
  items,
  label
}: {
  items: { label: string; href?: string }[]
  label: string
}) {
  return (
    <nav aria-label={label} className="text-muted-foreground mb-6 text-sm">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => (
          <li key={item.label + index} className="flex items-center gap-1.5">
            {index > 0 ? <span aria-hidden>/</span> : null}
            {item.href ? (
              <Link href={item.href} className="hover:text-foreground">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-foreground">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

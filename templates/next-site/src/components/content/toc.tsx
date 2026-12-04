export function TableOfContents({
  title,
  items
}: {
  title: string
  items: { id: string; text: string }[]
}) {
  if (items.length < 2) return null
  return (
    <nav aria-label={title} className="bg-card rounded-xl border p-5 text-sm">
      <p className="mb-3 font-semibold">{title}</p>
      <ol className="space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="text-muted-foreground hover:text-foreground">
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

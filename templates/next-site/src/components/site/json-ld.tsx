/** Structured data for search engines and AI answers. `null` entries are skipped. */
export function JsonLd({ data }: { data: (object | null)[] | object }) {
  const items = (Array.isArray(data) ? data : [data]).filter(Boolean)
  if (!items.length) return null
  return (
    <script
      type="application/ld+json"
      // `<` escaped so content can never close the script tag
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(items.length === 1 ? items[0] : items).replace(/</g, '\\u003c')
      }}
    />
  )
}

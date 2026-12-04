import { siteConfig } from '../../../siteConfig'

export { metadata, viewport } from 'next-sanity/studio'

/** The Studio has its own root layout: no site header, footer, fonts or preview overlays. */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={siteConfig.languages.default}>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  )
}

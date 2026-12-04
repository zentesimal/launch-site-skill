import type { MetadataRoute } from 'next'
import { site } from '@/config/site'
import { getContent } from '@/content'
import { defaultLocale } from '@/lib/i18n'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: getContent(defaultLocale).tagline,
    start_url: '/',
    display: 'browser',
    background_color: site.look.light.background,
    theme_color: site.look.light.accent,
    icons: [{ src: '/icon', sizes: '64x64', type: 'image/png' }]
  }
}

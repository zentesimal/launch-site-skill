import { NextStudio } from 'next-sanity/studio'
import config from '../../../../sanity.config'

/** Sanity Studio, where you and your team edit the blog, help center, changelog and legal pages. */
export const dynamic = 'force-static'

export default function StudioPage() {
  return <NextStudio config={config} />
}

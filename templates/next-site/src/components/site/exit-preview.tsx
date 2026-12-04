'use client'

import Link from 'next/link'
import { useIsPresentationTool } from 'next-sanity/hooks'

/** "Exit preview" button, shown in draft mode outside the Studio's Presentation tool. */
export function ExitPreview({ label }: { label: string }) {
  const inPresentation = useIsPresentationTool()
  if (inPresentation !== false) return null
  return (
    <Link
      href="/api/draft-mode/disable"
      prefetch={false}
      className="bg-foreground text-background fixed bottom-4 right-4 z-50 rounded-lg px-4 py-2 text-sm shadow-lg"
    >
      {label}
    </Link>
  )
}

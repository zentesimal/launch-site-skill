'use client'

import dynamic from 'next/dynamic'

const VisualEditing = dynamic(() =>
  import('next-sanity/visual-editing').then((m) => m.VisualEditing)
)
const ExitPreview = dynamic(() => import('./exit-preview').then((m) => m.ExitPreview))

export function PreviewTools({ exitLabel }: { exitLabel: string }) {
  return (
    <>
      <VisualEditing />
      <ExitPreview label={exitLabel} />
    </>
  )
}

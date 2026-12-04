'use client'

import { useEffect, useState } from 'react'
import type { UiMessages } from '@/content/ui/types'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

const ORDER = ['light', 'dark', 'system'] as const

export function ThemeSwitcher({ labels }: { labels: UiMessages['theme'] }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect -- next-themes only knows the theme after hydration
  useEffect(() => setMounted(true), [])

  const current = (mounted ? theme : 'system') as (typeof ORDER)[number]
  const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]
  const Icon = current === 'light' ? Sun : current === 'dark' ? Moon : Monitor

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-9 items-center justify-center rounded-lg transition"
      aria-label={`${labels.toggle}: ${labels[current]}`}
      title={`${labels.toggle}: ${labels[current]}`}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  )
}

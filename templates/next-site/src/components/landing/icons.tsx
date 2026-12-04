import type { IconName } from '@/content/types'
import {
  BarChart3,
  BookOpen,
  Check,
  Clock,
  Globe,
  Heart,
  Layers,
  Lock,
  type LucideIcon,
  MessageCircle,
  Rocket,
  Search,
  Settings,
  Shield,
  Sparkles,
  Users,
  Zap
} from 'lucide-react'

/** The icons the copy can name. Add one here and to IconName in src/content/types.ts. */
export const icons: Record<IconName, LucideIcon> = {
  sparkles: Sparkles,
  zap: Zap,
  shield: Shield,
  clock: Clock,
  chart: BarChart3,
  users: Users,
  globe: Globe,
  message: MessageCircle,
  search: Search,
  lock: Lock,
  heart: Heart,
  rocket: Rocket,
  layers: Layers,
  settings: Settings,
  check: Check,
  book: BookOpen
}

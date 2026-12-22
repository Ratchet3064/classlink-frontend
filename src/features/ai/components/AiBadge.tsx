import { Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

/** Marks a text the AI wrote and nobody has approved yet. */
export function AiBadge({ label = 'AI draft' }: { label?: string }) {
  return (
    <Badge variant="secondary">
      <Sparkles data-icon="inline-start" />
      {label}
    </Badge>
  )
}

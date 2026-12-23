import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * "Nothing here yet": an icon, one sentence and an optional button.
 * On a page it is a dashed box on a solid card; `compact` is the small version for inside a card.
 */
export function EmptyState({
  icon: Icon,
  children,
  action,
  compact = false,
}: {
  icon: LucideIcon
  children: ReactNode
  action?: ReactNode
  compact?: boolean
}) {
  if (compact) {
    return (
      <p className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
        <Icon className="size-4 shrink-0" aria-hidden />
        {children}
      </p>
    )
  }
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-10 text-center">
      <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="text-sm text-muted-foreground">{children}</p>
      {action}
    </div>
  )
}

import type { ReactNode } from 'react'

/** The box Recharts shows on hover: a title and a few lines. */
export function ChartTooltip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-sm">
      <p className="font-medium">{title}</p>
      {children}
    </div>
  )
}

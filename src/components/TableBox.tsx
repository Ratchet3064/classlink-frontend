import type { ReactNode } from 'react'

/** A solid, bordered box for a table that sits straight on the page (not inside a Card). */
export function TableBox({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border bg-card px-2 py-1">{children}</div>
}

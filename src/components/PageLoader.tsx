import { TableBox } from '@/components/TableBox'
import { Skeleton } from '@/components/ui/skeleton'

/** Grey page-shaped placeholder (title, a row of figures, a block) while the first data of a page loads. */
export function PageLoader() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading">
      <div className="space-y-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="hidden h-24 rounded-xl lg:block" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  )
}

/** A few grey rows while one part of a page (a list, a card, a table) loads. */
export function SectionLoader() {
  return (
    <div className="space-y-2" role="status" aria-label="Loading">
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-11/12" />
      <Skeleton className="h-5 w-4/5" />
    </div>
  )
}

/** A table-shaped placeholder (header and rows in a TableBox) for a list page such as Students or Fees. */
export function TableLoader({ rows = 6 }: { rows?: number }) {
  return (
    <TableBox>
      <div className="space-y-3 px-2 py-3" role="status" aria-label="Loading">
        <Skeleton className="h-4 w-1/3" />
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    </TableBox>
  )
}

/** Card-shaped blocks for a list of cards (e.g. the day's sessions). */
export function CardsLoader({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-20 rounded-xl" />
      ))}
    </div>
  )
}

/** The owner's reports while they load: four figures, then four chart cards (like OwnerReports). */
export function DashboardLoader() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-72 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

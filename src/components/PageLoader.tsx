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

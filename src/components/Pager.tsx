import { Button } from '@/components/ui/button'
import type { Page } from '@/types/api'

/** Previous / Next under a paged table. Shows nothing when there is only one page. */
export function Pager({ data, onChange }: { data: Page<unknown>; onChange: (page: number) => void }) {
  if (data.totalPages <= 1) return null
  return (
    <div className="mt-4 flex w-fit items-center gap-3 rounded-lg border bg-card p-1.5 text-sm">
      <Button variant="outline" size="sm" disabled={data.page === 0} onClick={() => onChange(data.page - 1)}>
        Previous
      </Button>
      <span>
        Page {data.page + 1} of {data.totalPages} ({data.totalItems} in total)
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={data.page + 1 >= data.totalPages}
        onClick={() => onChange(data.page + 1)}
      >
        Next
      </Button>
    </div>
  )
}

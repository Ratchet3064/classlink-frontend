import { Loader2 } from 'lucide-react'

/** Centered spinner while the first data of a page is loading. */
export function PageLoader() {
  return (
    <div className="flex min-h-[50svh] items-center justify-center text-muted-foreground">
      <Loader2 className="size-6 animate-spin" aria-label="Loading" />
    </div>
  )
}

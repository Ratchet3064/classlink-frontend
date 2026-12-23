import { Loader2 } from 'lucide-react'

/** Centered spinner for the whole screen, while we find out the institute and who is logged in. */
export function Spinner() {
  return (
    <div className="flex min-h-svh items-center justify-center text-muted-foreground">
      <Loader2 className="size-6 animate-spin" aria-label="Loading" />
    </div>
  )
}

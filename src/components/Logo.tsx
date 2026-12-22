import { cn } from '@/lib/utils'

/**
 * The ClassLink logo: seven dots forming a "C" (from public/brand/classlink-mark.svg, kept inline so
 * it takes the text colour, currentColor, in both themes). "wordmark" adds "lasslink" after the mark.
 * Size it with a text size: the mark is 1em high.
 */
export function Logo({ variant = 'wordmark', className }: { variant?: 'mark' | 'wordmark'; className?: string }) {
  const mark = (
    <svg
      viewBox="19 23 150.4 162"
      fill="currentColor"
      aria-hidden
      className="h-[1em] w-auto shrink-0"
    >
      <circle cx="142.4" cy="57.6" r="9" />
      <circle cx="100" cy="40" r="11" />
      <circle cx="57.6" cy="57.6" r="13" />
      <circle cx="40" cy="100" r="15" />
      <circle cx="57.6" cy="142.4" r="17" />
      <circle cx="100" cy="160" r="19" />
      <circle cx="142.4" cy="142.4" r="21" />
    </svg>
  )
  if (variant === 'mark') {
    return (
      <span role="img" aria-label="ClassLink" className={cn('inline-flex', className)}>
        {mark}
      </span>
    )
  }
  return (
    <span
      role="img"
      aria-label="ClassLink"
      className={cn('inline-flex items-center gap-[0.04em] font-semibold tracking-tight', className)}
    >
      {mark}
      <span aria-hidden className="leading-none">
        lasslink
      </span>
    </span>
  )
}

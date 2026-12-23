import { Logo } from '@/components/Logo'
import { instituteInitial } from '@/components/instituteInitial'
import { cn } from '@/lib/utils'

const SIZES = {
  sm: 'size-7 rounded-md text-base', // top bar
  md: 'size-10 rounded-lg text-2xl', // login and sign-up cards
}

/**
 * An institute's letter tile: its initial in the Matemasie font (only used here) on a black tile
 * (white in dark mode). Decoration only: the institute name is always written next to it.
 */
export function InstituteTile({ name, size = 'md', className }: { name: string; size?: keyof typeof SIZES; className?: string }) {
  const initial = instituteInitial(name)
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-primary leading-none text-primary-foreground select-none',
        SIZES[size],
        className,
      )}
    >
      {initial ? <span className="font-tile">{initial}</span> : <Logo variant="mark" className="text-[0.8em]" />}
    </span>
  )
}

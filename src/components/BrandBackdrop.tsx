import type { ReactNode } from 'react'
import { Logo } from '@/components/Logo'

/**
 * The page around the login and sign-up forms: the dot grid, the ClassLink wordmark top left and
 * a large, very faint logo mark top right (decoration only, hidden from screen readers).
 */
export function BrandBackdrop({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-dot-grid">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-8 -right-20 text-[16rem] text-foreground/5 select-none sm:-top-16 sm:-right-24 sm:text-[30rem]"
      >
        <Logo variant="mark" />
      </div>
      <header className="relative p-4 sm:p-6">
        <Logo className="text-xl" />
      </header>
      <div className="relative flex flex-1 flex-col">{children}</div>
    </main>
  )
}

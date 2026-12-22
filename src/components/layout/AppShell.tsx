import { LogOut } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { useCurrentUser, useLogout } from '@/features/auth/api'
import { NotificationBell } from '@/features/notifications/components/NotificationBell'
import { cn } from '@/lib/utils'
import { ROLE_LABELS } from '@/types/api'
import { navItemsFor } from './nav'

/**
 * Layout for logged-in pages: top bar (institute, user, logout), a menu filtered by the
 * user's role (sidebar on desktop, a scrollable row on phones), and the page itself.
 */
export function AppShell() {
  const me = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()
  const items = navItemsFor(me.role)

  function handleLogout() {
    logout.mutate(undefined, { onSuccess: () => navigate('/login', { replace: true }) })
  }

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-14 items-center justify-between gap-4 border-b px-4 print:hidden">
        <div className="min-w-0">
          <p className="truncate font-semibold">{me.institute.name}</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Only students and parents get notifications so far. */}
          {(me.role === 'STUDENT' || me.role === 'PARENT') && <NotificationBell />}
          <div className="hidden text-right text-sm sm:block">
            <p className="font-medium leading-tight">{me.fullName}</p>
            <p className="text-muted-foreground leading-tight">{ROLE_LABELS[me.role]}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} disabled={logout.isPending}>
            <LogOut />
            Log out
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <nav className="flex gap-1 overflow-x-auto border-b p-2 md:w-56 md:flex-col md:border-r md:border-b-0 print:hidden">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end} // without it, "Classes" stays highlighted on /classes/5
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted',
                  isActive && 'bg-muted font-medium',
                )
              }
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <main className="flex-1 p-4 md:p-6 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

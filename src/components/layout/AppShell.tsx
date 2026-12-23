import { ChevronDown, KeyRound, LogOut, Menu, Monitor, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { InstituteTile } from '@/components/InstituteTile'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useCurrentUser, useLogout } from '@/features/auth/api'
import { NotificationBell } from '@/features/notifications/components/NotificationBell'
import { setTheme, useTheme, type ThemeChoice } from '@/lib/theme'
import { cn } from '@/lib/utils'
import { ROLE_LABELS, type Role } from '@/types/api'
import { navGroupsFor } from './nav'
import { ThemeToggle } from './ThemeControls'

/**
 * Layout for logged-in pages. The top bar and the sidebar stay where they are; only the page
 * (main) scrolls, over a faint dot grid. On phones the sidebar is a menu that slides in.
 */
export function AppShell() {
  const me = useCurrentUser()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="flex h-svh flex-col print:block print:h-auto">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b bg-background px-3 md:px-4 print:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open the menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </Button>
          <Logo className="hidden text-lg sm:inline-flex" />
          <span className="hidden text-muted-foreground sm:inline" aria-hidden>
            /
          </span>
          <InstituteTile name={me.institute.name} size="sm" />
          <p className="truncate font-medium">{me.institute.name}</p>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          {/* Only students and parents get notifications so far. */}
          {(me.role === 'STUDENT' || me.role === 'PARENT') && <NotificationBell />}
          <UserMenu />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 print:block">
        <nav aria-label="Main" className="hidden w-60 shrink-0 overflow-y-auto border-r bg-sidebar p-3 md:block print:hidden">
          <NavGroups role={me.role} />
        </nav>
        <main className="min-w-0 flex-1 overflow-y-auto bg-dot-grid bg-dot-grid-faint p-4 md:p-6 print:overflow-visible print:p-0">
          <Outlet />
        </main>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 overflow-y-auto bg-sidebar p-3">
          <SheetTitle className="px-2 pt-1">
            <Logo className="text-lg" />
          </SheetTitle>
          <nav aria-label="Main">
            <NavGroups role={me.role} onNavigate={() => setMenuOpen(false)} />
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  )
}

/** The menu, grouped (Teaching, Money, Admin). The current page is a black pill (white in dark mode). */
function NavGroups({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  return (
    <div className="space-y-4">
      {navGroupsFor(role).map((group) => (
        <div key={group.title ?? 'top'} className="space-y-0.5">
          {group.title && (
            <p className="px-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{group.title}</p>
          )}
          {group.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end} // without it, "Classes" stays highlighted on /classes/5
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                  isActive
                    ? 'bg-primary font-medium text-primary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent',
                )
              }
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </div>
      ))}
    </div>
  )
}

const THEMES: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

/** The user's name opens: theme (light, dark, system), change password, log out. */
function UserMenu() {
  const me = useCurrentUser()
  const logout = useLogout()
  const navigate = useNavigate()
  const { choice } = useTheme()

  function handleLogout() {
    logout.mutate(undefined, { onSuccess: () => navigate('/login', { replace: true }) })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" className="h-10 gap-2 px-2" />}>
        <span className="hidden text-right text-sm sm:block">
          <span className="block leading-tight font-medium">{me.fullName}</span>
          <span className="block leading-tight text-muted-foreground">{ROLE_LABELS[me.role]}</span>
        </span>
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground sm:hidden">
          {me.fullName.charAt(0)}
        </span>
        <ChevronDown className="text-muted-foreground" />
        <span className="sr-only">Account menu</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={choice} onValueChange={(value) => setTheme(value as ThemeChoice)}>
            {THEMES.map((t) => (
              <DropdownMenuRadioItem key={t.value} value={t.value}>
                <t.icon />
                {t.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate('/account/password')}>
          <KeyRound />
          Change password
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLogout} disabled={logout.isPending}>
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

import { Outlet } from 'react-router'
import { useCurrentUser } from '@/features/auth/api'
import type { Role } from '@/types/api'

/**
 * Only shows its child routes to the given roles. This is for a friendly UI only:
 * the backend checks roles on every request (@PreAuthorize) whatever the UI does.
 */
export function RequireRole({ roles }: { roles: Role[] }) {
  const me = useCurrentUser()
  if (!roles.includes(me.role)) {
    return <p className="text-muted-foreground">You do not have access to this page.</p>
  }
  return <Outlet />
}

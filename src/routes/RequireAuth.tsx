import { Navigate, Outlet, useLocation } from 'react-router'
import { PageLoader } from '@/components/PageLoader'
import { useMe } from '@/features/auth/api'

/** Only shows its child routes to a logged-in user; everyone else goes to /login. */
export function RequireAuth() {
  const { data: me, isPending, isError } = useMe()
  const location = useLocation()

  if (isPending) return <PageLoader />
  if (isError) {
    return <p className="p-6 text-destructive">Could not reach ClassLink. Please try again in a moment.</p>
  }
  if (!me) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

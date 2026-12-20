import { Outlet } from 'react-router'
import { PageLoader } from '@/components/PageLoader'
import { InstituteNotFoundPage } from '@/features/errors/InstituteNotFoundPage'
import { useInstitute } from '@/features/auth/api'
import { ApiError } from '@/lib/api'

/** Wraps every institute page: checks the subdomain belongs to a real institute first. */
export function InstituteGate() {
  const { isPending, error } = useInstitute()

  if (isPending) return <PageLoader />
  if (error instanceof ApiError && error.status === 404) return <InstituteNotFoundPage />
  if (error) {
    return <p className="p-6 text-destructive">Could not reach ClassLink. Please try again in a moment.</p>
  }
  return <Outlet />
}

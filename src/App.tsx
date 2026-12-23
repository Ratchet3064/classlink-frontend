import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router'
import { Toaster } from '@/components/Toaster'
import { instituteQuery, meQuery } from '@/features/auth/api'
import { queryClient } from '@/lib/queryClient'
import { hideSplash } from '@/lib/splash'
import { getTenantSlug } from '@/lib/tenant'
import { router } from '@/routes/router'

const onInstituteSite = getTenantSlug() !== null

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SplashGate />
      <Toaster>
        <RouterProvider router={router} />
      </Toaster>
    </QueryClientProvider>
  )
}

/**
 * Keeps the splash from index.html up until the first page can show. On an institute's site that is
 * when the institute and the logged-in user are known (InstituteGate and RequireAuth wait for the same
 * two queries), so a logged-in user never sees the login page flash. Starting both here also loads them
 * at the same time. The platform site waits for nothing. No extra delay: it hides as soon as it can.
 */
function SplashGate() {
  const institute = useQuery({ ...instituteQuery, enabled: onInstituteSite })
  const me = useQuery({ ...meQuery, enabled: onInstituteSite })
  const waiting = onInstituteSite && (institute.isPending || me.isPending)

  // Effects run after React has drawn the page underneath, so the fade shows the real page.
  useEffect(() => {
    if (!waiting) hideSplash()
  }, [waiting])

  return null
}

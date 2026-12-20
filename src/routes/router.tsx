import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { ChangePasswordPage } from '@/features/auth/ChangePasswordPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { HealthPage } from '@/features/health/HealthPage'
import { LandingPage } from '@/features/signup/LandingPage'
import { getTenantSlug } from '@/lib/tenant'
import { InstituteGate } from './InstituteGate'
import { RequireAuth } from './RequireAuth'

/** class.asell.me: landing page with institute sign-up. */
const platformRoutes: RouteObject[] = [
  { path: '/', element: <LandingPage /> },
  { path: '/status', element: <HealthPage /> },
  { path: '*', element: <Navigate to="/" replace /> },
]

/** <slug>.class.asell.me: the institute's app. */
const instituteRoutes: RouteObject[] = [
  { path: '/status', element: <HealthPage /> },
  {
    element: <InstituteGate />, // 404 page if the institute doesn't exist
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: <RequireAuth />, // everything below needs a logged-in user
        children: [
          {
            element: <AppShell />, // top bar + role-filtered menu
            children: [
              { path: '/', element: <DashboardPage /> },
              { path: '/account/password', element: <ChangePasswordPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]

// The same app serves both: the host name decides which set of pages exists.
export const router = createBrowserRouter(getTenantSlug() ? instituteRoutes : platformRoutes)

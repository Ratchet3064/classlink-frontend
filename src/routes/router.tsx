import { createBrowserRouter } from 'react-router'
import { HealthPage } from '@/features/health/HealthPage'

// All app routes live here. Login, role-based layouts, etc. arrive in feat/auth-tenancy.
export const router = createBrowserRouter([
  { path: '/', element: <HealthPage /> },
])

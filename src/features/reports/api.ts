import { useQuery } from '@tanstack/react-query'
import { apiGet } from '@/lib/api'
import type { OwnerDashboard } from '@/types/api'

/** The owner's figures and charts, calculated by the backend on each request. */
export function useOwnerDashboard() {
  return useQuery({ queryKey: ['reports', 'dashboard'], queryFn: () => apiGet<OwnerDashboard>('/reports/dashboard') })
}

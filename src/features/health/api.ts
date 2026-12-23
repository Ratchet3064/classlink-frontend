import { useQuery } from '@tanstack/react-query'
import { apiGet } from '@/lib/api'

export type HealthResponse = {
  status: 'UP' | 'DOWN'
  database: 'UP' | 'DOWN'
  /** Git commit the backend was built from ("dev" locally). HealthController.java */
  version: string
}

/** GET /api/health, refreshed every 10 seconds. */
export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => apiGet<HealthResponse>('/health'),
    refetchInterval: 10_000,
  })
}

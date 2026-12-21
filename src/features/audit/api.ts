import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiGet } from '@/lib/api'
import type { AuditLogEntry, Page } from '@/types/api'

/** 50 per page, newest first. staleTime 0: other pages add entries, so always ask again. */
export function useAuditLog(page: number) {
  return useQuery({
    queryKey: ['audit-log', page],
    queryFn: () => apiGet<Page<AuditLogEntry>>(`/audit-log?page=${page}`),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}

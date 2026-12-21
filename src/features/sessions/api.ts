import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost, apiPut } from '@/lib/api'
import type { ClassSession, MoveSessionRequest, UpcomingSession } from '@/types/api'

/** staleTime 0 in this file: other people mark attendance at the same time, so always ask again. */

export function useSessionsOn(date: string) {
  return useQuery({
    queryKey: ['sessions', 'day', date],
    queryFn: () => apiGet<ClassSession[]>(`/sessions?date=${date}`),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}

export function useCourseSessions(courseId: number) {
  return useQuery({
    queryKey: ['sessions', 'course', courseId],
    queryFn: () => apiGet<ClassSession[]>(`/sessions?courseId=${courseId}`),
    staleTime: 0,
  })
}

export function useSession(id: number) {
  return useQuery({
    queryKey: ['sessions', id],
    queryFn: () => apiGet<ClassSession>(`/sessions/${id}`),
    staleTime: 0,
  })
}

/** Teachers, students and parents: their own sessions in the next 2 weeks. */
export function useUpcomingSessions() {
  return useQuery({
    queryKey: ['sessions', 'upcoming'],
    queryFn: () => apiGet<UpcomingSession[]>('/sessions/upcoming'),
  })
}

function useSessionMutation<TBody, TResult>(mutationFn: (body: TBody) => Promise<TResult>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['sessions'] }),
  })
}

export const useGenerateSessions = () =>
  useSessionMutation(() => apiPost<{ created: number }>('/sessions/generate'))

export const useCancelSession = () =>
  useSessionMutation(({ id, reason }: { id: number; reason: string }) =>
    apiPut<ClassSession>(`/sessions/${id}/cancel`, { reason }),
  )

export const useMoveSession = () =>
  useSessionMutation(({ id, body }: { id: number; body: MoveSessionRequest }) =>
    apiPut<ClassSession>(`/sessions/${id}/move`, body),
  )

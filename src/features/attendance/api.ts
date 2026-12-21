import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost, apiPut } from '@/lib/api'
import type { AttendanceStatus, ClassSession, CourseAttendance, RosterEntry, ScanResponse } from '@/types/api'

/** The roster's key starts with ['sessions', id], so refreshing the session refreshes it too. */
export function useRoster(sessionId: number) {
  return useQuery({
    queryKey: ['sessions', sessionId, 'roster'],
    queryFn: () => apiGet<RosterEntry[]>(`/sessions/${sessionId}/attendance`),
    staleTime: 0,
  })
}

/** Every change also makes attendance histories out of date. */
function useAttendanceMutation<TBody, TResult>(mutationFn: (body: TBody) => Promise<TResult>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] })
      queryClient.invalidateQueries({ queryKey: ['attendance'] })
    },
  })
}

export const useScan = (sessionId: number) =>
  useAttendanceMutation((code: string) => apiPost<ScanResponse>(`/sessions/${sessionId}/scan`, { code }))

export const useSetAttendance = (sessionId: number) =>
  useAttendanceMutation(({ studentId, status }: { studentId: number; status: AttendanceStatus }) =>
    apiPut<RosterEntry>(`/sessions/${sessionId}/attendance/${studentId}`, { status }),
  )

export const useCloseSession = (sessionId: number) =>
  useAttendanceMutation(() => apiPut<ClassSession>(`/sessions/${sessionId}/close`))

export function useStudentAttendance(studentId: number) {
  return useQuery({
    queryKey: ['attendance', 'student', studentId],
    queryFn: () => apiGet<CourseAttendance[]>(`/students/${studentId}/attendance`),
  })
}

/** A student's own attendance, or all of a parent's children's. */
export function useMyAttendance() {
  return useQuery({ queryKey: ['attendance', 'mine'], queryFn: () => apiGet<CourseAttendance[]>('/attendance/mine') })
}

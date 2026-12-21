import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost, apiPut } from '@/lib/api'
import type { Role, UserAccount, UserSummary } from '@/types/api'

export type NewStaffMember = {
  fullName: string
  email: string
  phone: string
  role: Extract<Role, 'STAFF' | 'TEACHER'>
  password: string
}

/** Owner, staff and teachers (OWNER only). */
export function useStaff() {
  return useQuery({ queryKey: ['users'], queryFn: () => apiGet<UserAccount[]>('/users') })
}

/** Active teachers, for the class form. */
export function useTeachers() {
  return useQuery({ queryKey: ['users', 'teachers'], queryFn: () => apiGet<UserSummary[]>('/users/teachers') })
}

/** Find parents by name, email or phone (at least 2 characters). */
export function useParentSearch(query: string) {
  return useQuery({
    queryKey: ['users', 'parents', query],
    queryFn: () => apiGet<UserAccount[]>(`/users/parents?q=${encodeURIComponent(query)}`),
    enabled: query.trim().length >= 2,
  })
}

export function useCreateStaffMember() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: NewStaffMember) => apiPost<UserAccount>('/users', body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

/** Activate or deactivate any login the current user may manage (also students and parents). */
export function useSetUserActive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) => apiPut<UserAccount>(`/users/${id}/active`, { active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['students'] })
    },
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ id, newPassword }: { id: number; newPassword: string }) =>
      apiPut<void>(`/users/${id}/password`, { newPassword }),
  })
}

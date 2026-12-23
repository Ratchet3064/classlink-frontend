import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, apiGet, apiPost, apiPut } from '@/lib/api'
import type { InstitutePublic, Me } from '@/types/api'

/**
 * The logged-in user, or null when not logged in. A 401 is a normal answer here ("nobody"),
 * not an error. Exported for SplashGate (App.tsx), which waits for the same query.
 */
export const meQuery = queryOptions({
  queryKey: ['me'],
  queryFn: async (): Promise<Me | null> => {
    try {
      return await apiGet<Me>('/auth/me')
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
  },
  staleTime: 5 * 60_000,
})

/** The logged-in user. Every page that needs the user reads it from this one cached query. */
export function useMe() {
  return useQuery(meQuery)
}

/** For pages inside RequireAuth, where the user is guaranteed to be loaded. */
export function useCurrentUser(): Me {
  const { data } = useMe()
  if (!data) throw new Error('useCurrentUser() used outside RequireAuth')
  return data
}

/** Name of the institute this subdomain belongs to (404 if there is no such institute). */
export const instituteQuery = queryOptions({
  queryKey: ['institute'],
  queryFn: () => apiGet<InstitutePublic>('/institute'),
  staleTime: Infinity,
})

export function useInstitute() {
  return useQuery(instituteQuery)
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    /** login is an email address, or a student code for students. */
    mutationFn: (body: { login: string; password: string }) => apiPost<Me>('/auth/login', body),
    onSuccess: (me) => queryClient.setQueryData(['me'], me),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiPost<void>('/auth/logout'),
    onSuccess: () => {
      // Forget everything cached for this user, so the next user starts clean.
      queryClient.clear()
      queryClient.setQueryData(['me'], null)
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { currentPassword: string; newPassword: string }) => apiPut<void>('/auth/password', body),
  })
}

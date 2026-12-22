import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiPut } from '@/lib/api'
import type { InstitutePublic } from '@/types/api'

/** The owner's institute settings. The current values come with the logged-in user (['me']). */
export function useUpdateSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: { showRank: boolean }) => apiPut<InstitutePublic>('/institute/settings', body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['results'] })
    },
  })
}

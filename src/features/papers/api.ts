import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api'
import type { MarksGrid, Paper, PaperRequest, SaveMarksRequest } from '@/types/api'

/** A class's papers with their statistics, newest first. */
export function useCoursePapers(courseId: number) {
  return useQuery({
    queryKey: ['papers', 'course', courseId],
    queryFn: () => apiGet<Paper[]>(`/courses/${courseId}/papers`),
  })
}

/** The marks grid: the paper and one row per student expected on its date. */
export function useMarksGrid(paperId: number) {
  return useQuery({
    queryKey: ['papers', 'grid', paperId],
    queryFn: () => apiGet<MarksGrid>(`/papers/${paperId}/marks`),
  })
}

/**
 * Every change to a paper or its marks changes the statistics, the class's list and the results,
 * so everything under ['papers'] and ['results'] is fetched again. Only after success: a refetch
 * rebuilds the marks grid, which would throw away marks typed before a failed save.
 */
function usePaperMutation<TBody, TResult>(mutationFn: (body: TBody) => Promise<TResult>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['papers'] })
      queryClient.invalidateQueries({ queryKey: ['results'] })
    },
  })
}

export const useCreatePaper = () =>
  usePaperMutation(({ courseId, body }: { courseId: number; body: PaperRequest }) =>
    apiPost<Paper>(`/courses/${courseId}/papers`, body),
  )

export const useUpdatePaper = () =>
  usePaperMutation(({ id, body }: { id: number; body: PaperRequest }) => apiPut<Paper>(`/papers/${id}`, body))

export const useDeletePaper = () => usePaperMutation((id: number) => apiDelete<void>(`/papers/${id}`))

export const useSaveMarks = () =>
  usePaperMutation(({ id, body }: { id: number; body: SaveMarksRequest }) =>
    apiPut<MarksGrid>(`/papers/${id}/marks`, body),
  )

/** Students and parents are told; this can't be undone. */
export const useReleasePaper = () => usePaperMutation((id: number) => apiPut<Paper>(`/papers/${id}/release`))

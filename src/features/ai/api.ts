import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost, apiPut } from '@/lib/api'
import type { AiDraft, AiDraftType, AiStatus, AtRiskStudent, PaperDraftRequest } from '@/types/api'

/** Can the AI buttons be used? (no API key, or today's limit used up: see aiOffReason) */
export function useAiStatus() {
  return useQuery({ queryKey: ['ai', 'status'], queryFn: () => apiGet<AiStatus>('/ai/status'), staleTime: 5 * 60_000 })
}

/** Students flagged by the rules, highest score first. */
export function useAtRisk() {
  return useQuery({ queryKey: ['ai', 'risk'], queryFn: () => apiGet<AtRiskStudent[]>('/risk') })
}

/** A class's drafts of one type, newest first. month: only for summaries. */
export function useCourseDrafts(courseId: number, type: AiDraftType, month?: string) {
  const query = new URLSearchParams({ type })
  if (month) query.set('month', month)
  return useQuery({
    queryKey: ['ai', 'drafts', courseId, type, month ?? null],
    queryFn: () => apiGet<AiDraft[]>(`/courses/${courseId}/ai-drafts?${query}`),
  })
}

export function useDraft(id: number) {
  return useQuery({ queryKey: ['ai', 'draft', id], queryFn: () => apiGet<AiDraft>(`/ai-drafts/${id}`) })
}

/**
 * Every AI change refreshes everything under ['ai'] (including today's AI count), and ['results']
 * too: an approved summary appears on the results pages. A failed request refreshes the AI status,
 * so after "today's limit is reached" the buttons turn off at once.
 */
function useAiMutation<TBody, TResult>(mutationFn: (body: TBody) => Promise<TResult>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai'] })
      queryClient.invalidateQueries({ queryKey: ['results'] })
    },
    onError: () => queryClient.invalidateQueries({ queryKey: ['ai', 'status'] }),
  })
}

export const useExplainRisk = () =>
  useAiMutation((studentId: number) => apiPost<AtRiskStudent['explanation']>(`/risk/${studentId}/explanation`))

export const useDraftSummary = () =>
  useAiMutation(({ courseId, studentId, month }: { courseId: number; studentId: number; month: string }) =>
    apiPost<AiDraft>(`/courses/${courseId}/students/${studentId}/summaries`, { month }),
  )

export const useDraftFeedback = () =>
  useAiMutation(({ paperId, studentId }: { paperId: number; studentId: number }) =>
    apiPost<AiDraft>(`/papers/${paperId}/marks/${studentId}/feedback-draft`),
  )

export const useDraftPaper = () =>
  useAiMutation(({ courseId, body }: { courseId: number; body: PaperDraftRequest }) =>
    apiPost<AiDraft>(`/courses/${courseId}/paper-drafts`, body),
  )

/** Saves the teacher's edits; it stays a draft. */
export const useEditDraft = () =>
  useAiMutation(({ id, content }: { id: number; content: string }) => apiPut<AiDraft>(`/ai-drafts/${id}`, { content }))

/** The teacher's text is kept. An approved summary is shown to the student and parent, who are told. */
export const useApproveDraft = () =>
  useAiMutation(({ id, content }: { id: number; content: string }) =>
    apiPut<AiDraft>(`/ai-drafts/${id}/approve`, { content }),
  )

export const useRejectDraft = () => useAiMutation((id: number) => apiPut<AiDraft>(`/ai-drafts/${id}/reject`))

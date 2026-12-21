import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost, apiPut } from '@/lib/api'
import type {
  CourseFeeSummary,
  Invoice,
  InvoiceStatus,
  MyInvoice,
  Page,
  PaymentRequest,
  Receipt,
  StudentListItem,
} from '@/types/api'

export type InvoiceFilter = {
  month: string
  /** '' = all classes */
  courseId: string
  /** '' = any status */
  status: InvoiceStatus | ''
  q: string
  page: number
}

export function useInvoices(filter: InvoiceFilter) {
  return useQuery({
    queryKey: ['fees', 'list', filter],
    queryFn: () => {
      const params = new URLSearchParams({ month: filter.month, q: filter.q, page: String(filter.page) })
      if (filter.courseId) params.set('courseId', filter.courseId)
      if (filter.status) params.set('status', filter.status)
      return apiGet<Page<Invoice>>(`/invoices?${params}`)
    },
    placeholderData: keepPreviousData,
  })
}

/** One line per class with that month's totals. */
export function useFeeSummary(month: string) {
  return useQuery({
    queryKey: ['fees', 'summary', month],
    queryFn: () => apiGet<CourseFeeSummary[]>(`/invoices/summary?month=${month}`),
  })
}

/** staleTime 0: always ask again, because another counter may just have taken a payment. */
export function useStudentInvoices(studentId: number) {
  return useQuery({
    queryKey: ['fees', 'student', studentId],
    queryFn: () => apiGet<Invoice[]>(`/students/${studentId}/invoices`),
    staleTime: 0,
  })
}

export function useReceipt(id: number) {
  return useQuery({ queryKey: ['fees', 'receipt', id], queryFn: () => apiGet<Receipt>(`/payments/${id}`) })
}

/** A student's own invoices, or all of a parent's children's. */
export function useMyFees() {
  return useQuery({ queryKey: ['fees', 'mine'], queryFn: () => apiGet<MyInvoice[]>('/fees/mine') })
}

/**
 * Creating invoices, paying and waiving all change the lists, the totals and the student's history,
 * so everything under ['fees'] is fetched again. Also after an error: "already paid" means our list is old.
 */
function useFeeMutation<TBody, TResult>(mutationFn: (body: TBody) => Promise<TResult>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['fees'] }),
  })
}

export const useGenerateInvoices = () =>
  useFeeMutation((month: string) => apiPost<{ created: number }>('/invoices/generate', { month }))

export const useWaiveInvoice = () =>
  useFeeMutation(({ id, reason }: { id: number; reason: string }) => apiPut<Invoice>(`/invoices/${id}/waive`, { reason }))

export const usePay = () => useFeeMutation((body: PaymentRequest) => apiPost<Receipt>('/payments', body))

/** The counter's search. A mutation, not a query, because it runs when Enter is pressed (or the scanner sends it). */
export function useFindStudent() {
  return useMutation({
    mutationFn: (text: string) => apiGet<Page<StudentListItem>>(`/students?q=${encodeURIComponent(text)}`),
  })
}

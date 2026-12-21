import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiGet, apiPost, apiPut } from '@/lib/api'
import type {
  Enrollment,
  Page,
  ParentInput,
  StudentDetail,
  StudentDetailsInput,
  StudentListItem,
  StudentLoginInput,
} from '@/types/api'

/** Search by name, code or phone, 20 per page. Keeps showing the old page while the next one loads. */
export function useStudents(query: string, page: number) {
  return useQuery({
    queryKey: ['students', 'list', query, page],
    queryFn: () => apiGet<Page<StudentListItem>>(`/students?q=${encodeURIComponent(query)}&page=${page}`),
    placeholderData: keepPreviousData,
  })
}

export function useStudent(id: number) {
  return useQuery({ queryKey: ['students', id], queryFn: () => apiGet<StudentDetail>(`/students/${id}`) })
}

export type RegisterStudentRequest = {
  student: StudentDetailsInput
  parent: ParentInput | null
  login: StudentLoginInput | null
}

export function useRegisterStudent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: RegisterStudentRequest) => apiPost<StudentDetail>('/students', body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['students'] }),
  })
}

/** Every change to one student returns the whole StudentDetail; we put it straight into the cache. */
function useStudentMutation<T>(request: (id: number, body: T) => Promise<StudentDetail>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: T }) => request(id, body),
    onSuccess: (student) => {
      queryClient.setQueryData(['students', student.id], student)
      queryClient.invalidateQueries({ queryKey: ['students', 'list'] })
    },
  })
}

export const useUpdateStudent = () =>
  useStudentMutation<StudentDetailsInput>((id, body) => apiPut(`/students/${id}`, body))

export const useSetParent = () => useStudentMutation<ParentInput>((id, body) => apiPut(`/students/${id}/parent`, body))

export const useCreateStudentLogin = () =>
  useStudentMutation<StudentLoginInput>((id, body) => apiPost(`/students/${id}/login`, body))

export const useSetStudentActive = () =>
  useStudentMutation<{ active: boolean }>((id, body) => apiPut(`/students/${id}/active`, body))

export function useEnroll(studentId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (courseId: number) => apiPost<Enrollment>(`/students/${studentId}/enrollments`, { courseId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students', studentId] })
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['fees'] }) // joining creates this month's invoice
    },
  })
}

export function useLeaveClass(studentId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (enrollmentId: number) => apiPut<Enrollment>(`/enrollments/${enrollmentId}/leave`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students', studentId] })
      queryClient.invalidateQueries({ queryKey: ['courses'] })
    },
  })
}

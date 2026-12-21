import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api'
import type { Course, CourseRequest, CourseStudent, Hall } from '@/types/api'

// Halls

export function useHalls() {
  return useQuery({ queryKey: ['halls'], queryFn: () => apiGet<Hall[]>('/halls') })
}

export function useSaveHall() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: { id?: number; name: string; capacity: number }) =>
      id ? apiPut<Hall>(`/halls/${id}`, body) : apiPost<Hall>('/halls', body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['halls'] }),
  })
}

export function useDeleteHall() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => apiDelete<void>(`/halls/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['halls'] }),
  })
}

// Classes (courses in code). A teacher gets only their own classes from the backend.

export function useCourses() {
  return useQuery({ queryKey: ['courses'], queryFn: () => apiGet<Course[]>('/courses') })
}

export function useCourse(id: number) {
  return useQuery({ queryKey: ['courses', id], queryFn: () => apiGet<Course>(`/courses/${id}`) })
}

export function useCourseStudents(id: number) {
  return useQuery({ queryKey: ['courses', id, 'students'], queryFn: () => apiGet<CourseStudent[]>(`/courses/${id}/students`) })
}

export function useSaveCourse() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id?: number; body: CourseRequest }) =>
      id ? apiPut<Course>(`/courses/${id}`, body) : apiPost<Course>('/courses', body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['sessions'] }) // the class's coming sessions follow
    },
  })
}

export function useSetCourseActive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) => apiPut<Course>(`/courses/${id}/active`, { active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] })
      queryClient.invalidateQueries({ queryKey: ['sessions'] }) // the class's coming sessions follow
    },
  })
}

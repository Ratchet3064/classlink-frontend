import { useQuery } from '@tanstack/react-query'
import { apiGet } from '@/lib/api'
import type { CourseResults } from '@/types/api'

/** One student's papers in one class, released or not (owner, staff, the class's teacher). */
export function useStudentCourseResults(courseId: number, studentId: number) {
  return useQuery({
    queryKey: ['results', 'course', courseId, studentId],
    queryFn: () => apiGet<CourseResults>(`/courses/${courseId}/students/${studentId}/results`),
  })
}

/** A student's results in every class (student page). */
export function useStudentResults(studentId: number) {
  return useQuery({
    queryKey: ['results', 'student', studentId],
    queryFn: () => apiGet<CourseResults[]>(`/students/${studentId}/results`),
  })
}

/** Released results only: the student's own, or every child's for a parent. */
export function useMyResults() {
  return useQuery({ queryKey: ['results', 'mine'], queryFn: () => apiGet<CourseResults[]>('/results/mine') })
}

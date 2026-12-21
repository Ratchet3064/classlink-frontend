import { useQuery } from '@tanstack/react-query'
import { apiGet } from '@/lib/api'
import type { TimetableEntry } from '@/types/api'

/** The logged-in teacher's, student's or parent's weekly classes (the backend decides which). */
export function useTimetable() {
  return useQuery({ queryKey: ['timetable'], queryFn: () => apiGet<TimetableEntry[]>('/timetable') })
}

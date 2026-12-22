import type { NotificationType } from '@/types/api'

/** The page a notification opens. */
export const NOTIFICATION_LINKS: Record<NotificationType, string> = {
  ABSENT: '/my-attendance',
  ABSENCE_CORRECTED: '/my-attendance',
  FEES_OVERDUE: '/my-fees',
  SESSION_CANCELLED: '/timetable',
  SESSION_MOVED: '/timetable',
  RESULTS_RELEASED: '/my-results',
  PROGRESS_SUMMARY: '/my-results',
}

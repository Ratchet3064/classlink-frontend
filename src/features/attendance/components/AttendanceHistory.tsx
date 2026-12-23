import { Badge } from '@/components/ui/badge'
import { formatDay } from '@/lib/format'
import type { CourseAttendance } from '@/types/api'

/** One class: the percentage, and each date with present or absent. */
export function AttendanceHistory({ course }: { course: CourseAttendance }) {
  const percent = Math.round((course.present / course.total) * 100)
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-medium">{course.courseName}</p>
        <p className="shrink-0 text-sm">
          <span className="text-lg font-semibold">{percent}%</span> ({course.present} of {course.total})
        </p>
      </div>
      <ul className="max-h-60 divide-y overflow-y-auto text-sm">
        {course.sessions.map((s) => (
          <li key={s.sessionId} className="flex items-center justify-between gap-3 py-1.5">
            <span>
              {formatDay(s.date)}, {s.startTime}
            </span>
            {s.status === 'PRESENT' ? <Badge variant="good">Present</Badge> : <Badge variant="bad">Absent</Badge>}
          </li>
        ))}
      </ul>
    </div>
  )
}

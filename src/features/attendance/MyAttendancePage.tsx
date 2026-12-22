import { CalendarCheck } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Card, CardContent } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/api'
import { useMyAttendance } from './api'
import { AttendanceHistory } from './components/AttendanceHistory'

/** Students see their own attendance, parents every child's. */
export function MyAttendancePage() {
  const me = useCurrentUser()
  const attendance = useMyAttendance()

  if (attendance.isPending) return <PageLoader />
  if (attendance.isError) return <FormError error={attendance.error} />

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="My attendance"
        description={me.role === 'PARENT' ? "Your children's attendance in each class" : 'Your attendance in each class'}
      />
      {attendance.data.length === 0 && <EmptyState icon={CalendarCheck}>No attendance yet.</EmptyState>}
      <div className="space-y-3">
        {attendance.data.map((course) => (
          <Card key={`${course.studentId}-${course.courseId}`} size="sm">
            <CardContent>
              {course.studentName && <p className="text-sm text-muted-foreground">{course.studentName}</p>}
              <AttendanceHistory course={course} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

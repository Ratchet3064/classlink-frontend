import { CalendarCheck } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { SectionLoader } from '@/components/PageLoader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useStudentAttendance } from '../api'
import { AttendanceHistory } from './AttendanceHistory'

/** The attendance of one student, on the student's page. */
export function StudentAttendanceCard({ studentId }: { studentId: number }) {
  const attendance = useStudentAttendance(studentId)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {attendance.isPending && <SectionLoader />}
        <FormError error={attendance.error} />
        {attendance.data?.length === 0 && <EmptyState icon={CalendarCheck} compact>No attendance yet.</EmptyState>}
        {attendance.data?.map((course) => (
          <AttendanceHistory key={course.courseId} course={course} />
        ))}
      </CardContent>
    </Card>
  )
}

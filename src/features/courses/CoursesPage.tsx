import { BookOpen } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { TableBox } from '@/components/TableBox'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useCurrentUser } from '@/features/auth/api'
import { formatMoney, formatScheduleShort } from '@/lib/format'
import { useCourses } from './api'

/** OWNER/STAFF see all classes; a TEACHER sees only their own (the backend decides). */
export function CoursesPage() {
  const me = useCurrentUser()
  const courses = useCourses()
  const canEdit = me.role === 'OWNER' || me.role === 'STAFF'

  if (courses.isPending) return <PageLoader />
  if (courses.isError) return <FormError error={courses.error} />

  return (
    <div>
      <PageHeader
        title={canEdit ? 'Classes' : 'My classes'}
        actions={
          canEdit && (
            <Link to="/classes/new" className={buttonVariants()}>
              New class
            </Link>
          )
        }
      />
      {courses.data.length === 0 ? (
        <EmptyState icon={BookOpen}>No classes yet.</EmptyState>
      ) : (
        <TableBox>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Class</TableHead>
                <TableHead className="hidden sm:table-cell">Grade</TableHead>
                <TableHead className="hidden md:table-cell">Teacher</TableHead>
                <TableHead>Timetable</TableHead>
                <TableHead className="hidden md:table-cell text-right">Monthly fee</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.data.map((course) => (
                <TableRow key={course.id} className={course.active ? undefined : 'text-muted-foreground'}>
                  <TableCell>
                    <Link to={`/classes/${course.id}`} className="font-medium hover:underline">
                      {course.name}
                    </Link>
                    <div className="text-xs text-muted-foreground">{course.subject}</div>
                    {!course.active && <Badge variant="outline">Not running</Badge>}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{course.grade}</TableCell>
                  <TableCell className="hidden md:table-cell">{course.teacher.fullName}</TableCell>
                  <TableCell>{formatScheduleShort(course.schedule)}</TableCell>
                  <TableCell className="hidden md:table-cell text-right">{formatMoney(course.monthlyFee)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableBox>
      )}
    </div>
  )
}

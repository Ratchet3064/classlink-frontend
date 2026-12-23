import { Users } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useCurrentUser } from '@/features/auth/api'
import { CourseMaterialsCard } from '@/features/materials/components/CourseMaterialsCard'
import { CoursePapersCard } from '@/features/papers/components/CoursePapersCard'
import { CourseSessionsCard } from '@/features/sessions/components/CourseSessionsCard'
import { formatDate, formatMoney, formatSlot } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useCourse, useCourseStudents, useSetCourseActive } from './api'

/** A class and the students in it. Teachers can open their own classes (read-only). */
export function CourseDetailPage() {
  const id = Number(useParams().id)
  const me = useCurrentUser()
  const course = useCourse(id)
  const students = useCourseStudents(id)
  const setActive = useSetCourseActive()
  const canEdit = me.role === 'OWNER' || me.role === 'STAFF'
  // Papers, marks and materials: the owner and the class's teacher. Office staff only look.
  const canTeach = me.role === 'OWNER' || me.role === 'TEACHER'

  if (course.isPending) return <PageLoader />
  if (course.isError) return <FormError error={course.error} />
  const c = course.data

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <>
            {c.name} {!c.active && <Badge variant="outline">Not running</Badge>}
          </>
        }
        description={`${c.subject} · Grade ${c.grade}`}
        actions={
          (canEdit || canTeach) && (
            <>
              {canTeach && (
                <>
                  <Link to={`/classes/${c.id}/summaries`} className={cn(buttonVariants({ variant: 'outline' }))}>
                    Progress summaries
                  </Link>
                  <Link to={`/classes/${c.id}/paper-drafts`} className={cn(buttonVariants({ variant: 'outline' }))}>
                    Paper drafts
                  </Link>
                </>
              )}
              {canEdit && (
                <>
                  <Link to={`/classes/${c.id}/edit`} className={cn(buttonVariants({ variant: 'outline' }))}>
                    Edit
                  </Link>
                  <Button
                    variant="outline"
                    disabled={setActive.isPending}
                    onClick={() => setActive.mutate({ id: c.id, active: !c.active })}
                  >
                    {c.active ? 'Stop this class' : 'Run this class again'}
                  </Button>
                </>
              )}
            </>
          )
        }
      />
      <FormError error={setActive.error} />
      <Card className="max-w-xl">
        <CardContent className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          <span className="text-muted-foreground">Teacher</span>
          <span>{c.teacher.fullName}</span>
          <span className="text-muted-foreground">Hall</span>
          <span>{c.hall?.name ?? 'No fixed hall'}</span>
          <span className="text-muted-foreground">Monthly fee</span>
          <span>{formatMoney(c.monthlyFee)}</span>
          <span className="text-muted-foreground">Timetable</span>
          <span>
            {c.schedule.map((slot) => (
              <div key={`${slot.dayOfWeek}-${slot.startTime}`}>{formatSlot(slot)}</div>
            ))}
          </span>
        </CardContent>
      </Card>

      <CourseSessionsCard courseId={id} />

      <div className="grid gap-4 lg:grid-cols-2">
        <CoursePapersCard courseId={id} canChange={canTeach} />
        <CourseMaterialsCard courseId={id} canChange={canTeach} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Students ({students.data?.length ?? '…'})</CardTitle>
        </CardHeader>
        <CardContent>
          {students.isError && <FormError error={students.error} />}
          {students.data?.length === 0 && <EmptyState icon={Users} compact>No students in this class yet.</EmptyState>}
          {students.data && students.data.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden sm:table-cell">Grade</TableHead>
                  <TableHead className="hidden sm:table-cell">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.data.map((s) => (
                  <TableRow key={s.studentId}>
                    <TableCell className="font-mono">{s.studentCode}</TableCell>
                    <TableCell>
                      {canEdit ? (
                        <Link to={`/students/${s.studentId}`} className="hover:underline">
                          {s.fullName}
                        </Link>
                      ) : (
                        s.fullName
                      )}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{s.grade}</TableCell>
                    <TableCell className="hidden sm:table-cell">{formatDate(s.enrolledOn)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

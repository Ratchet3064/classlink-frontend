import { CalendarDays } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/api'
import { UpcomingSessions } from '@/features/sessions/components/UpcomingSessions'
import { DAY_LABELS, DAYS } from '@/types/api'
import { useTimetable } from './api'

/** A week, day by day. Parents see every child's classes, labelled with the child's name. */
export function TimetablePage() {
  const me = useCurrentUser()
  const timetable = useTimetable()

  if (timetable.isPending) return <PageLoader />
  if (timetable.isError) return <FormError error={timetable.error} />

  const days = DAYS.map((day) => ({ day, entries: timetable.data.filter((e) => e.dayOfWeek === day) })).filter(
    (d) => d.entries.length > 0,
  )

  return (
    <div className="max-w-2xl">
      <PageHeader title="Timetable" description={me.role === 'PARENT' ? "Your children's classes each week" : 'Your classes each week'} />
      {days.length === 0 && <EmptyState icon={CalendarDays}>No classes yet.</EmptyState>}
      <div className="space-y-3">
        {days.map(({ day, entries }) => (
          <Card key={day} size="sm">
            <CardHeader>
              <CardTitle>{DAY_LABELS[day]}</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {entries.map((e) => (
                <div key={`${e.courseId}-${e.startTime}-${e.studentName}`} className="flex gap-4 py-2 first:pt-0 last:pb-0">
                  <div className="w-24 shrink-0 font-mono text-sm">
                    {e.startTime}–{e.endTime}
                  </div>
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">{e.courseName}</p>
                    <p className="text-muted-foreground">
                      {[e.subject, e.hallName, me.role !== 'TEACHER' && e.teacherName].filter(Boolean).join(' · ')}
                    </p>
                    {e.studentName && <p className="text-muted-foreground">For {e.studentName}</p>}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
      <UpcomingSessions />
    </div>
  )
}

import { CalendarDays } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { SectionLoader } from '@/components/PageLoader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDay } from '@/lib/format'
import { useCourseSessions } from '../api'
import { SessionBadges } from './SessionBadges'

/** All sessions of a class on the class's page, newest first. */
export function CourseSessionsCard({ courseId }: { courseId: number }) {
  const sessions = useCourseSessions(courseId)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sessions</CardTitle>
      </CardHeader>
      <CardContent>
        {sessions.isPending && <SectionLoader />}
        <FormError error={sessions.error} />
        {sessions.data?.length === 0 && <EmptyState icon={CalendarDays} compact>No sessions yet.</EmptyState>}
        <ul className="max-h-80 divide-y overflow-y-auto text-sm">
          {sessions.data?.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <Link to={`/sessions/${s.id}`} className="font-medium hover:underline">
                {formatDay(s.date)}, {s.startTime}
              </Link>
              <SessionBadges session={s} />
              {s.marked > 0 && (
                <span className="ml-auto text-muted-foreground">
                  {s.present} of {s.expected} present
                </span>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

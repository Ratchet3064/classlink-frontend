import { CalendarDays } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { SectionLoader } from '@/components/PageLoader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDay } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useUpcomingSessions } from '../api'
import { SessionBadges } from './SessionBadges'

/** "Next 2 weeks" under the weekly timetable: real dates, with cancelled and moved classes. */
export function UpcomingSessions() {
  const sessions = useUpcomingSessions()

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Next 2 weeks</CardTitle>
      </CardHeader>
      <CardContent>
        {sessions.isPending && <SectionLoader />}
        <FormError error={sessions.error} />
        {sessions.data?.length === 0 && <EmptyState icon={CalendarDays} compact>Nothing planned.</EmptyState>}
        <ul className="divide-y text-sm">
          {sessions.data?.map((s) => (
            <li key={`${s.id}-${s.studentName}`} className="py-2 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className={cn('font-medium', s.status === 'CANCELLED' && 'line-through')}>
                  {formatDay(s.date)}, {s.startTime}–{s.endTime}
                </span>
                <SessionBadges session={s} />
              </div>
              <p className="text-muted-foreground">
                {[s.courseName, s.hallName, s.studentName && `for ${s.studentName}`].filter(Boolean).join(' · ')}
              </p>
              {s.moved && (
                <p className="text-muted-foreground">
                  Was {formatDay(s.scheduledDate)}, {s.scheduledStart}
                </p>
              )}
              {s.note && <p>{s.note}</p>}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

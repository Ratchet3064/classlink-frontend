import { CalendarDays } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { SectionLoader } from '@/components/PageLoader'
import { formatDay } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useUpcomingSessions } from '../api'
import { SessionBadges } from './SessionBadges'

/** "Next 2 weeks" under the weekly timetable: real dates, with cancelled and moved classes. */
export function UpcomingSessions() {
  const sessions = useUpcomingSessions()

  return (
    <section className="mt-6">
      <h2 className="mb-2 text-lg font-semibold">Next 2 weeks</h2>
      {sessions.isPending && <SectionLoader />}
      <FormError error={sessions.error} />
      {sessions.data?.length === 0 && <EmptyState icon={CalendarDays}>Nothing planned.</EmptyState>}
      <ul className="divide-y text-sm">
        {sessions.data?.map((s) => (
          <li key={`${s.id}-${s.studentName}`} className="py-2">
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
    </section>
  )
}

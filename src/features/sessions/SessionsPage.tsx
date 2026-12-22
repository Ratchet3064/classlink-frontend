import { CalendarX, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { SectionLoader } from '@/components/PageLoader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useCurrentUser } from '@/features/auth/api'
import { addDays, formatDay, today } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ClassSession } from '@/types/api'
import { useGenerateSessions, useSessionsOn } from './api'
import { CancelSessionDialog } from './components/CancelSessionDialog'
import { MoveSessionDialog } from './components/MoveSessionDialog'
import { SessionBadges } from './components/SessionBadges'

/** One day's sessions. Teachers see only their own; only the office can move and cancel. */
export function SessionsPage() {
  const me = useCurrentUser()
  const isOffice = me.role !== 'TEACHER'
  const [date, setDate] = useState(today)
  const [cancelling, setCancelling] = useState<ClassSession | null>(null)
  const [moving, setMoving] = useState<ClassSession | null>(null)
  const sessions = useSessionsOn(date)
  const generate = useGenerateSessions()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sessions"
        description={formatDay(date)}
        actions={
          isOffice && (
            <Button variant="outline" disabled={generate.isPending} onClick={() => generate.mutate(undefined)}>
              Create sessions
            </Button>
          )
        }
      />
      {generate.data && (
        <Alert>
          <AlertDescription>
            {generate.data.created} session(s) created. Every class has its sessions for the next 4 weeks; this also
            happens by itself every night.
          </AlertDescription>
        </Alert>
      )}
      <FormError error={generate.error} />

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}>
          <ChevronLeft />
        </Button>
        <Input
          type="date"
          aria-label="Date"
          className="w-40"
          value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)}
        />
        <Button variant="outline" size="icon" aria-label="Next day" onClick={() => setDate(addDays(date, 1))}>
          <ChevronRight />
        </Button>
        {date !== today() && (
          <Button variant="outline" onClick={() => setDate(today())}>
            Today
          </Button>
        )}
      </div>

      {sessions.isPending && <SectionLoader />}
      <FormError error={sessions.error} />
      {sessions.data?.length === 0 && <EmptyState icon={CalendarX}>No sessions on this day.</EmptyState>}
      <div className="space-y-3">
        {sessions.data?.map((s) => (
          <Card key={s.id} size="sm">
            <CardContent className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="w-24 shrink-0 font-mono text-sm">
                {s.startTime}–{s.endTime}
              </div>
              <div className="min-w-48 flex-1 text-sm">
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  <Link to={`/sessions/${s.id}`} className="hover:underline">
                    {s.courseName}
                  </Link>
                  <SessionBadges session={s} />
                </p>
                <p className="text-muted-foreground">
                  {[s.hallName, isOffice && s.teacherName].filter(Boolean).join(' · ')}
                </p>
                {s.note && <p className="text-muted-foreground">Reason: {s.note}</p>}
              </div>
              {s.status !== 'CANCELLED' && (
                <div className="text-sm">
                  {s.present} of {s.expected} present
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {s.status === 'SCHEDULED' && s.date === today() && (
                  <Link to={`/sessions/${s.id}/door`} className={cn(buttonVariants({ size: 'sm' }))}>
                    Door screen
                  </Link>
                )}
                <Link to={`/sessions/${s.id}`} className={cn(buttonVariants({ size: 'sm', variant: 'outline' }))}>
                  Open
                </Link>
                {isOffice && s.status === 'SCHEDULED' && s.marked === 0 && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => setMoving(s)}>
                      Move
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setCancelling(s)}>
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {cancelling && <CancelSessionDialog session={cancelling} onClose={() => setCancelling(null)} />}
      {moving && <MoveSessionDialog session={moving} onClose={() => setMoving(null)} />}
    </div>
  )
}

import { Users } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { TableBox } from '@/components/TableBox'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useCloseSession, useRoster, useSetAttendance } from '@/features/attendance/api'
import { formatDay, today } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { AttendanceStatus, RosterEntry } from '@/types/api'
import { useSession } from './api'
import { SessionBadges } from './components/SessionBadges'

/** The attendance list of one session: mark by hand, close, and correct afterwards. */
export function SessionDetailPage() {
  const id = Number(useParams().id)
  const session = useSession(id)
  const roster = useRoster(id)
  const setAttendance = useSetAttendance(id)
  const close = useCloseSession(id)

  if (session.isPending || roster.isPending) return <PageLoader />
  if (session.isError) return <FormError error={session.error} />
  if (roster.isError) return <FormError error={roster.error} />
  const s = session.data
  const canMark = s.status !== 'CANCELLED' && s.date <= today() // ISO dates sort like text
  const isOpen = s.status === 'SCHEDULED' && canMark
  const missing = roster.data.filter((r) => r.status === null).length

  function handleClose() {
    if (confirm(`Close this session? ${missing} student(s) who are not marked will be marked absent.`)) {
      close.mutate(undefined)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-2">
            {s.courseName} <SessionBadges session={s} />
          </span>
        }
        description={
          <>
            {formatDay(s.date)}, {s.startTime}–{s.endTime}
            {s.hallName && ` · ${s.hallName}`}
            {s.moved && ` · moved from ${formatDay(s.scheduledDate)}, ${s.scheduledStart}`}
            {s.note && ` · ${s.note}`}
          </>
        }
        actions={
          isOpen && (
            <>
              {s.date === today() && (
                <Link to={`/sessions/${id}/door`} className={cn(buttonVariants())}>
                  Door screen
                </Link>
              )}
              <Button variant="outline" disabled={close.isPending} onClick={handleClose}>
                Close session
              </Button>
            </>
          )
        }
      />
      <FormError error={close.error ?? setAttendance.error} />
      {s.status !== 'CANCELLED' && (
        <Card size="sm">
          <CardContent className="text-sm">
            {s.present} of {s.expected} present
            {isOpen && missing > 0 && `, ${missing} not marked yet`}
          </CardContent>
        </Card>
      )}
      {roster.data.length === 0 ? (
        <EmptyState icon={Users}>No students in this class on that day.</EmptyState>
      ) : (
        <TableBox>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hidden sm:table-cell">Code</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Arrived</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {roster.data.map((entry) => (
                <TableRow key={entry.studentId}>
                  <TableCell className="hidden font-mono sm:table-cell">{entry.studentCode}</TableCell>
                  <TableCell className="font-medium">{entry.studentName}</TableCell>
                  <TableCell>{entry.status === 'PRESENT' && entry.markedAt?.slice(11, 16)}</TableCell>
                  <TableCell className="text-right">
                    {canMark && (
                      <StatusButtons
                        entry={entry}
                        disabled={setAttendance.isPending}
                        onChange={(status) => setAttendance.mutate({ studentId: entry.studentId, status })}
                      />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableBox>
      )}
      {s.status === 'CLOSED' && (
        <p className="text-sm text-muted-foreground">
          This session is closed. You can still correct a mistake; corrections are written to the audit log.
        </p>
      )}
    </div>
  )
}

/** Present / Absent; the current status is the filled button. */
function StatusButtons({
  entry,
  disabled,
  onChange,
}: {
  entry: RosterEntry
  disabled: boolean
  onChange: (status: AttendanceStatus) => void
}) {
  return (
    <div className="inline-flex gap-1">
      <Button
        size="sm"
        variant={entry.status === 'PRESENT' ? 'default' : 'outline'}
        aria-pressed={entry.status === 'PRESENT'}
        disabled={disabled}
        onClick={() => onChange('PRESENT')}
      >
        Present
      </Button>
      <Button
        size="sm"
        variant={entry.status === 'ABSENT' ? 'destructive' : 'outline'}
        aria-pressed={entry.status === 'ABSENT'}
        disabled={disabled}
        onClick={() => onChange('ABSENT')}
      >
        Absent
      </Button>
    </div>
  )
}

import { Link } from 'react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatMoney, formatPercent } from '@/lib/format'
import type { OwnerDashboard } from '@/types/api'

/** The four headline figures at the top of the owner's home page. */
export function StatTiles({ headline }: { headline: OwnerDashboard['headline'] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Tile label="Received this month" value={formatMoney(headline.receivedThisMonth)} note="Cash taken at the counter" />
      <Link to="/fees" className="rounded-xl hover:bg-muted">
        <Tile
          label="Unpaid fees"
          value={formatMoney(headline.unpaid)}
          note={headline.overdue > 0 ? `${formatMoney(headline.overdue)} of it overdue` : 'Nothing overdue'}
          warn={headline.overdue > 0}
        />
      </Link>
      <Tile label="Active students" value={String(headline.activeStudents)} note="Registered and not marked inactive" />
      <Tile
        label="Attendance"
        value={formatPercent(headline.attendancePercent)}
        note="Present, closed sessions of the last 4 weeks"
      />
    </div>
  )
}

function Tile({ label, value, note, warn = false }: { label: string; value: string; note: string; warn?: boolean }) {
  return (
    <Card size="sm" className="h-full bg-transparent">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
      </CardHeader>
      <CardContent className={warn ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>{note}</CardContent>
    </Card>
  )
}

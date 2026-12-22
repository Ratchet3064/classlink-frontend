import { Link } from 'react-router'
import { StatCard } from '@/components/StatCard'
import { formatMoney, formatPercent } from '@/lib/format'
import type { OwnerDashboard } from '@/types/api'

/** The four headline figures at the top of the owner's home page. */
export function StatTiles({ headline }: { headline: OwnerDashboard['headline'] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Received this month" value={formatMoney(headline.receivedThisMonth)} note="Cash taken at the counter" />
      <Link to="/fees" className="rounded-xl transition-opacity hover:opacity-80">
        <StatCard
          label="Unpaid fees"
          value={formatMoney(headline.unpaid)}
          note={headline.overdue > 0 ? `${formatMoney(headline.overdue)} of it overdue` : 'Nothing overdue'}
          warn={headline.overdue > 0}
        />
      </Link>
      <StatCard label="Active students" value={String(headline.activeStudents)} note="Registered and not marked inactive" />
      <StatCard
        label="Attendance"
        value={formatPercent(headline.attendancePercent)}
        note="Present, closed sessions of the last 4 weeks"
      />
    </div>
  )
}

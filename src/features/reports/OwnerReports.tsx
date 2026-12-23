import { FormError } from '@/components/FormError'
import { DashboardLoader } from '@/components/PageLoader'
import { useOwnerDashboard } from './api'
import { AttendanceCard } from './components/AttendanceCard'
import { IncomeCard } from './components/IncomeCard'
import { ResultsCard } from './components/ResultsCard'
import { StatTiles } from './components/StatTiles'
import { UnpaidCard } from './components/UnpaidCard'

/** The owner's reports on the home page: four figures, then income, unpaid fees, attendance and results. */
export function OwnerReports() {
  const dashboard = useOwnerDashboard()

  if (dashboard.isPending) return <DashboardLoader />
  if (dashboard.isError) return <FormError error={dashboard.error} />
  const d = dashboard.data

  return (
    <div className="space-y-6">
      <StatTiles headline={d.headline} />
      <div className="grid gap-4 xl:grid-cols-2">
        <IncomeCard income={d.income} />
        <UnpaidCard unpaid={d.unpaid} />
        <AttendanceCard attendance={d.attendance} />
        <ResultsCard results={d.results} />
      </div>
    </div>
  )
}

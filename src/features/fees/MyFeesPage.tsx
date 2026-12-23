import { Wallet } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { StatCard } from '@/components/StatCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/api'
import { formatDate, formatMoney, formatMonth } from '@/lib/format'
import { useMyFees } from './api'
import { InvoiceStatusBadge } from './components/InvoiceStatusBadge'

/** Students see their own fees, parents every child's, newest month first. */
export function MyFeesPage() {
  const me = useCurrentUser()
  const fees = useMyFees()

  if (fees.isPending) return <PageLoader />
  if (fees.isError) return <FormError error={fees.error} />

  const months = [...new Set(fees.data.map((f) => f.month))] // already sorted by the backend
  const toPay = fees.data.filter((f) => f.status === 'UNPAID').reduce((sum, f) => sum + f.amount, 0)

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="My fees"
        description={me.role === 'PARENT' ? "Your children's class fees" : 'Your class fees'}
      />
      {months.length === 0 ? (
        <EmptyState icon={Wallet}>No fees yet.</EmptyState>
      ) : (
        <div className="mb-4">
          <StatCard label="To pay at the office" value={formatMoney(toPay)} note={toPay > 0 ? undefined : 'Nothing to pay.'} />
        </div>
      )}
      <div className="space-y-3">
        {months.map((month) => (
          <Card key={month} size="sm">
            <CardHeader>
              <CardTitle>{formatMonth(month)}</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {fees.data
                .filter((f) => f.month === month)
                .map((f) => (
                  <div key={f.id} className="flex items-start justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-medium">{f.courseName}</p>
                      {f.studentName && <p className="text-muted-foreground">For {f.studentName}</p>}
                      {f.paidOn && (
                        <p className="text-muted-foreground">
                          Paid {formatDate(f.paidOn)}, receipt {f.receiptNo}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 space-y-1 text-right">
                      <p>{formatMoney(f.amount)}</p>
                      <InvoiceStatusBadge status={f.status} overdue={f.overdue} />
                    </div>
                  </div>
                ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

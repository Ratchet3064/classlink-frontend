import { Badge } from '@/components/ui/badge'
import type { InvoiceStatus } from '@/types/api'

export function InvoiceStatusBadge({ status, overdue }: { status: InvoiceStatus; overdue: boolean }) {
  if (status === 'PAID') return <Badge>Paid</Badge>
  if (status === 'WAIVED') return <Badge variant="secondary">Waived</Badge>
  return overdue ? <Badge variant="destructive">Overdue</Badge> : <Badge variant="outline">Unpaid</Badge>
}

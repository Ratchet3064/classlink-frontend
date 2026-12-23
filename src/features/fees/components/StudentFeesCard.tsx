import { Receipt } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { SectionLoader } from '@/components/PageLoader'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatMoney, formatMonth } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useStudentInvoices } from '../api'
import { InvoiceStatusBadge } from './InvoiceStatusBadge'

/** The fee history on the student's page. */
export function StudentFeesCard({ studentId }: { studentId: number }) {
  const invoices = useStudentInvoices(studentId)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fees</CardTitle>
        <CardAction>
          <Link
            to={`/fees/collect?student=${studentId}`}
            className={cn(buttonVariants({ size: 'sm', variant: 'outline' }))}
          >
            Collect payment
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {invoices.isPending && <SectionLoader />}
        <FormError error={invoices.error} />
        {invoices.data?.length === 0 && <EmptyState icon={Receipt} compact>No invoices yet.</EmptyState>}
        {invoices.data && invoices.data.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead>Class</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.data.map((i) => (
                <TableRow key={i.id}>
                  <TableCell>{formatMonth(i.month)}</TableCell>
                  <TableCell>{i.courseName}</TableCell>
                  <TableCell className="text-right">{formatMoney(i.amount)}</TableCell>
                  <TableCell>
                    <InvoiceStatusBadge status={i.status} overdue={i.overdue} />{' '}
                    {i.paymentId && (
                      <Link to={`/receipts/${i.paymentId}`} className="font-mono text-xs hover:underline">
                        {i.receiptNo}
                      </Link>
                    )}
                    {i.waiveReason && <div className="text-xs text-muted-foreground">{i.waiveReason}</div>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

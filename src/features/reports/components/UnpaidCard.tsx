import { Link } from 'react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatMoney } from '@/lib/format'
import type { OwnerDashboard } from '@/types/api'

/** Unpaid invoices of this month and earlier, per class. */
export function UnpaidCard({ unpaid }: { unpaid: OwnerDashboard['unpaid'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Unpaid fees</CardTitle>
        <CardDescription>
          This month and earlier. Details on the <Link to="/fees" className="underline">Fees</Link> page.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {unpaid.length === 0 ? (
          <p className="text-sm text-muted-foreground">Every fee is paid or waived.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Class</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Invoices</TableHead>
                <TableHead className="text-right">Unpaid</TableHead>
                <TableHead className="text-right">Overdue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {unpaid.map((row) => (
                <TableRow key={row.courseId}>
                  <TableCell>{row.courseName}</TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">{row.invoices}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(row.amount)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.overdue > 0 ? (
                      <span className="text-destructive">{formatMoney(row.overdue)} overdue</span>
                    ) : (
                      <span className="text-muted-foreground">none</span>
                    )}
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

import { ChartColumn } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState } from '@/components/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatAmount, formatCompact, formatMoney, formatMonth, formatMonthShort } from '@/lib/format'
import type { OwnerDashboard } from '@/types/api'
import { ChartTooltip } from './ChartTooltip'

/** Cash received per month (bars), and the same per class in the table. */
export function IncomeCard({ income }: { income: OwnerDashboard['income'] }) {
  const bars = income.months.map((month, i) => ({ month, total: income.totals[i] }))
  return (
    <Card>
      <CardHeader>
        <CardTitle>Income</CardTitle>
        <CardDescription>Cash received per month (LKR), by the date it was paid</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={bars} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="month"
              tickFormatter={formatMonthShort}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tickFormatter={formatCompact}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickLine={false}
              axisLine={false}
              width={44}
            />
            <Tooltip
              cursor={{ fill: 'var(--muted)' }}
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <ChartTooltip title={formatMonth(String(payload[0].payload.month))}>
                    <p>{formatMoney(Number(payload[0].payload.total))}</p>
                  </ChartTooltip>
                ) : null
              }
            />
            <Bar dataKey="total" name="Received" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>

        {income.courses.length === 0 ? (
          <EmptyState icon={ChartColumn} compact>No payments in these months.</EmptyState>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Class</TableHead>
                {income.months.map((m, i) => (
                  <TableHead key={m} className={i < 3 ? 'hidden text-right sm:table-cell' : 'text-right'}>
                    {formatMonthShort(m)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {income.courses.map((c) => (
                <TableRow key={c.courseId}>
                  <TableCell>{c.courseName}</TableCell>
                  {c.amounts.map((amount, i) => (
                    <TableCell key={income.months[i]} className={amountCell(i)}>
                      {formatAmount(amount)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell>Total</TableCell>
                {income.totals.map((total, i) => (
                  <TableCell key={income.months[i]} className={amountCell(i)}>
                    {formatAmount(total)}
                  </TableCell>
                ))}
              </TableRow>
            </TableFooter>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

/** The three oldest months are hidden on a phone. */
function amountCell(index: number): string {
  return index < 3 ? 'hidden text-right tabular-nums sm:table-cell' : 'text-right tabular-nums'
}

import { ChartLine } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState } from '@/components/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate, formatPercent } from '@/lib/format'
import type { OwnerDashboard } from '@/types/api'
import { ChartTooltip } from './ChartTooltip'
import { changeText } from './reportFormat'

/** % present per week for the whole institute (line), and per class for the last 4 weeks (table). */
export function AttendanceCard({ attendance }: { attendance: OwnerDashboard['attendance'] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance</CardTitle>
        <CardDescription>Students present in closed sessions, per week (Monday to Sunday)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={attendance.weeks} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="weekStart"
              tickFormatter={(d: string) => formatDate(d).slice(0, -5)}
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickLine={false}
              axisLine={false}
              minTickGap={16}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              unit="%"
              tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ stroke: 'var(--border)' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const week = payload[0].payload as OwnerDashboard['attendance']['weeks'][number]
                return (
                  <ChartTooltip title={`Week of ${formatDate(week.weekStart)}`}>
                    <p>
                      {week.marked === 0 ? 'No closed sessions' : `${formatPercent(week.percent)} of ${week.marked} marked`}
                    </p>
                  </ChartTooltip>
                )
              }}
            />
            <Line
              dataKey="percent"
              name="Present"
              stroke="var(--series-1)"
              strokeWidth={2}
              dot={{ r: 4, fill: 'var(--series-1)', stroke: 'var(--card)', strokeWidth: 2 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>

        {attendance.courses.length === 0 ? (
          <EmptyState icon={ChartLine} compact>No closed sessions in the last 8 weeks.</EmptyState>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Class</TableHead>
                <TableHead className="text-right">Last 4 weeks</TableHead>
                <TableHead className="hidden text-right sm:table-cell">4 weeks before</TableHead>
                <TableHead className="text-right">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendance.courses.map((c) => (
                <TableRow key={c.courseId}>
                  <TableCell>{c.courseName}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatPercent(c.lastFourWeeks)}</TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">
                    {formatPercent(c.previousFourWeeks)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {changeText(c.lastFourWeeks, c.previousFourWeeks) ?? '–'}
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

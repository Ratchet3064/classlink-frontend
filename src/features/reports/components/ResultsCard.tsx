import { ChartBar } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { EmptyState } from '@/components/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate, formatPercent } from '@/lib/format'
import type { OwnerDashboard } from '@/types/api'
import { ChartTooltip } from './ChartTooltip'
import { shorten } from './reportFormat'

type Row = OwnerDashboard['results'][number]

/** Average result per class over the last 6 months (bars, best first) and the latest paper (table). */
export function ResultsCard({ results }: { results: OwnerDashboard['results'] }) {
  const bestFirst = [...results].sort((a, b) => b.averagePercent - a.averagePercent)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Results by class</CardTitle>
        <CardDescription>Average of the papers' class averages, last 6 months. Absent students not counted.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {results.length === 0 ? (
          <EmptyState icon={ChartBar} compact>No marks in the last 6 months.</EmptyState>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={Math.max(120, bestFirst.length * 44 + 32)}>
              <BarChart data={bestFirst} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 12 }}>
                <CartesianGrid horizontal={false} stroke="var(--border)" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  unit="%"
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  tickLine={false}
                  axisLine={false}
                />
                {/* Class names go above their bar (LabelList below), so no wrapping axis labels. */}
                <YAxis type="category" dataKey="courseName" hide />
                <Tooltip
                  cursor={{ fill: 'var(--muted)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const r = payload[0].payload as Row
                    return (
                      <ChartTooltip title={r.courseName}>
                        <p>
                          {formatPercent(r.averagePercent)} average over {r.papers} paper(s)
                        </p>
                      </ChartTooltip>
                    )
                  }}
                />
                <Bar dataKey="averagePercent" name="Average" fill="var(--series-1)" radius={[0, 4, 4, 0]} barSize={14} isAnimationActive={false}>
                  <LabelList
                    dataKey="courseName"
                    content={({ x, y, value }) => (
                      <text x={Number(x)} y={Number(y) - 6} fontSize={12} fill="var(--foreground)">
                        {shorten(String(value))}
                      </text>
                    )}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Papers</TableHead>
                  <TableHead className="text-right">Average</TableHead>
                  <TableHead className="hidden 2xl:table-cell">Latest paper</TableHead>
                  <TableHead className="text-right">Latest average</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((r) => (
                  <TableRow key={r.courseId}>
                    <TableCell>{r.courseName}</TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">{r.papers}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatPercent(r.averagePercent)}</TableCell>
                    <TableCell className="hidden text-muted-foreground 2xl:table-cell">
                      {r.latestTitle}, {formatDate(r.latestHeldOn)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatPercent(r.latestAveragePercent)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}
      </CardContent>
    </Card>
  )
}

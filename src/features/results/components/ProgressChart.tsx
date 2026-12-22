import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatDay, formatPercent, formatScore } from '@/lib/format'
import type { PaperResult } from '@/types/api'
import { progressPoints, type ProgressPoint } from './progress'

/**
 * The student's percentage on each paper (blue) against the class average (gray, dashed), oldest
 * paper first. Percentages, because papers can have different highest marks. An absent paper is a
 * gap in the student's line. The table next to it gives the same numbers.
 */
export function ProgressChart({ papers, studentName, height = 260 }: { papers: PaperResult[]; studentName: string; height?: number }) {
  const points = progressPoints(papers)
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={points} margin={{ top: 8, right: 16, bottom: 0, left: -16 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey="title" tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} />
        <YAxis
          domain={[0, 100]}
          ticks={[0, 25, 50, 75, 100]}
          unit="%"
          tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip content={<PointTooltip studentName={studentName} />} cursor={{ stroke: 'var(--border)' }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line
          name={studentName}
          dataKey="student"
          stroke="var(--series-1)"
          strokeWidth={2}
          dot={{ r: 4, fill: 'var(--series-1)', stroke: 'var(--card)', strokeWidth: 2 }}
          activeDot={{ r: 5 }}
          isAnimationActive={false}
        />
        <Line
          name="Class average"
          dataKey="average"
          stroke="var(--muted-foreground)"
          strokeWidth={2}
          strokeDasharray="4 4"
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

type TooltipProps = { studentName: string; active?: boolean; payload?: { payload: ProgressPoint }[] }

function PointTooltip({ studentName, active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-sm">
      <p className="font-medium">{p.title}</p>
      <p className="text-muted-foreground">{formatDay(p.heldOn)}</p>
      <p className="mt-1">
        {studentName}: {p.score === null ? formatScore(null) : `${p.score} / ${p.maxMarks} (${formatPercent(p.student)})`}
      </p>
      <p>Class average: {formatPercent(p.average)}</p>
    </div>
  )
}

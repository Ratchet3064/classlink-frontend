import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate, formatPercent, formatScore } from '@/lib/format'
import type { PaperResult } from '@/types/api'

/** One student's papers in one class, newest first (for the teacher, owner and office). */
export function ResultsTable({ papers }: { papers: PaperResult[] }) {
  const newestFirst = [...papers].reverse()
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Paper</TableHead>
          <TableHead className="hidden sm:table-cell">Date</TableHead>
          <TableHead>Score</TableHead>
          <TableHead>%</TableHead>
          <TableHead className="hidden sm:table-cell">Class average</TableHead>
          <TableHead className="hidden sm:table-cell">Rank</TableHead>
          <TableHead className="hidden md:table-cell">Feedback</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {newestFirst.map((p) => (
          <TableRow key={p.paperId}>
            <TableCell>
              {p.title} {!p.released && <Badge variant="outline">Not released</Badge>}
            </TableCell>
            <TableCell className="hidden sm:table-cell">{formatDate(p.heldOn)}</TableCell>
            <TableCell>
              {p.score === null ? formatScore(null) : `${p.score} / ${p.maxMarks}`}
            </TableCell>
            <TableCell>{formatPercent(p.percent)}</TableCell>
            <TableCell className="hidden sm:table-cell">{formatPercent(p.classAveragePercent)}</TableCell>
            <TableCell className="hidden sm:table-cell">{p.rank === null ? '–' : `${p.rank} of ${p.sat}`}</TableCell>
            <TableCell className="hidden whitespace-normal text-muted-foreground md:table-cell">{p.feedback}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

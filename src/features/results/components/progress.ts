import type { PaperResult } from '@/types/api'

/** One point on the progress chart. student is null when the student was absent (a gap in the line). */
export type ProgressPoint = {
  title: string
  heldOn: string
  score: number | null
  maxMarks: number
  student: number | null
  average: number | null
}

/** Papers oldest first, as percentages, so papers with different highest marks can be compared. */
export function progressPoints(papers: PaperResult[]): ProgressPoint[] {
  return papers.map((p) => ({
    title: p.title,
    heldOn: p.heldOn,
    score: p.score,
    maxMarks: p.maxMarks,
    student: p.percent,
    average: p.classAveragePercent,
  }))
}

/** "Rank 2 of 5", or null when there is no rank to show. */
export function rankText(result: PaperResult): string | null {
  return result.rank === null ? null : `Rank ${result.rank} of ${result.sat}`
}

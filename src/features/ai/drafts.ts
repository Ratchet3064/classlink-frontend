import { addMonths, currentMonth, formatPercent } from '@/lib/format'
import type { AiDraft } from '@/types/api'

/** This month and the months before it, newest first: "2026-12", "2026-11", ... */
export function recentMonths(count: number): string[] {
  return Array.from({ length: count }, (_, i) => addMonths(currentMonth(), -i))
}

/** Per student, the newest draft that isn't rejected (the drafts come newest first). */
export function currentDraftByStudent(drafts: AiDraft[]): Map<number, AiDraft> {
  const byStudent = new Map<number, AiDraft>()
  for (const draft of drafts) {
    if (draft.studentId !== null && draft.status !== 'REJECTED' && !byStudent.has(draft.studentId)) {
      byStudent.set(draft.studentId, draft)
    }
  }
  return byStudent
}

type SummaryPaper = {
  title: string
  maxMarks: number
  score: number | 'absent'
  percent: number | null
  classAveragePercent: number | null
}

/**
 * The facts a summary was written from, as short lines for the teacher to check against the text.
 * The input is the JSON stored with the draft (see AiDraftService.summaryFacts).
 */
export function summaryFactLines(input: AiDraft['input']): string[] {
  const lines = [`Attended ${input.sessionsAttended} of ${input.sessionsHeld} closed sessions`]
  for (const p of (input.papers ?? []) as SummaryPaper[]) {
    lines.push(
      p.score === 'absent'
        ? `${p.title}: absent`
        : `${p.title}: ${p.score} / ${p.maxMarks} (${formatPercent(p.percent)}), class average ${formatPercent(p.classAveragePercent)}`,
    )
  }
  return lines
}

/**
 * A paper draft is the questions and then a line "Marking guide" with the answers. Returns the two
 * parts, so the questions can be printed without the answers. guide is '' when there is no such line.
 */
export function splitMarkingGuide(content: string): { questions: string; guide: string } {
  const match = /^\s*marking guide\b.*$/im.exec(content)
  if (!match) return { questions: content, guide: '' }
  return { questions: content.slice(0, match.index).trimEnd(), guide: content.slice(match.index).trim() }
}

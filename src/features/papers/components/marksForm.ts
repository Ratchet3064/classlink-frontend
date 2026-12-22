import type { MarkRow, SaveMarksRequest } from '@/types/api'

/** One row of the grid as typed: an empty score means absent. */
export type MarkDraft = { studentId: number; score: string; feedback: string }

export function draftsOf(rows: MarkRow[]): MarkDraft[] {
  return rows.map((r) => ({
    studentId: r.studentId,
    score: r.score === null ? '' : String(r.score),
    feedback: r.feedback ?? '',
  }))
}

/**
 * The whole grid for PUT /papers/{id}/marks. The backend skips rows that did not change.
 * An absent student has no feedback (the backend refuses feedback without a score).
 */
export function requestOf(drafts: MarkDraft[]): SaveMarksRequest {
  return {
    marks: drafts.map((d) => {
      const absent = d.score.trim() === ''
      return {
        studentId: d.studentId,
        score: absent ? null : Number(d.score),
        feedback: absent || d.feedback.trim() === '' ? null : d.feedback.trim(),
      }
    }),
  }
}

/** True when something was typed that is not saved yet. */
export function hasChanges(drafts: MarkDraft[], rows: MarkRow[]): boolean {
  const saved = draftsOf(rows)
  return drafts.some((d, i) => same(d.score) !== same(saved[i].score) || d.feedback.trim() !== saved[i].feedback)
}

/** "41.50" and "41.5" are the same mark; "" stays "" (absent). */
function same(score: string): string {
  return score.trim() === '' ? '' : String(Number(score))
}

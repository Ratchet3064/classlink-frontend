import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatScore } from '@/lib/format'
import type { MarksGrid } from '@/types/api'
import { draftsOf, hasChanges, requestOf, type MarkDraft } from './marksForm'

type Props = {
  grid: MarksGrid
  readOnly: boolean
  saving: boolean
  releasing: boolean
  error: Error | null
  onSave: (body: ReturnType<typeof requestOf>) => void
  onRelease: () => void
}

/**
 * The marks grid: one row per student. A blank score means the student did not sit the paper.
 * Enter moves to the next student's score, so marks can be typed straight down the list.
 * The page gives this a new key after every save, so it starts again from the saved marks.
 */
export function MarksTable({ grid, readOnly, saving, releasing, error, onSave, onRelease }: Props) {
  const { paper, rows } = grid
  const [drafts, setDrafts] = useState<MarkDraft[]>(() => draftsOf(rows))
  const changed = hasChanges(drafts, rows)

  function change(index: number, field: 'score' | 'feedback', value: string) {
    setDrafts((current) => current.map((d, i) => (i === index ? { ...d, [field]: value } : d)))
  }

  function nextRowOnEnter(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    document.getElementById(`score-${index + 1}`)?.focus()
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onSave(requestOf(drafts))
  }

  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">No students were in this class on the paper's date.</p>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="hidden sm:table-cell">Code</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="w-28">Score / {paper.maxMarks}</TableHead>
            <TableHead>Feedback</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={row.studentId}>
              <TableCell className="hidden font-mono sm:table-cell">{row.studentCode}</TableCell>
              <TableCell>
                <Link
                  to={`/classes/${paper.courseId}/students/${row.studentId}/results`}
                  className="hover:underline"
                >
                  {row.studentName}
                </Link>
              </TableCell>
              <TableCell>
                {readOnly ? (
                  formatScore(row.score)
                ) : (
                  <Input
                    id={`score-${index}`}
                    aria-label={`Score of ${row.studentName}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={paper.maxMarks}
                    step={0.5}
                    placeholder="Absent"
                    value={drafts[index].score}
                    onChange={(e) => change(index, 'score', e.target.value)}
                    onKeyDown={(e) => nextRowOnEnter(e, index)}
                  />
                )}
              </TableCell>
              <TableCell className="whitespace-normal">
                {readOnly ? (
                  <span className="text-muted-foreground">{row.feedback}</span>
                ) : (
                  <Input
                    aria-label={`Feedback for ${row.studentName}`}
                    maxLength={1000}
                    placeholder={drafts[index].score.trim() === '' ? '' : 'Optional'}
                    disabled={drafts[index].score.trim() === ''}
                    value={drafts[index].feedback}
                    onChange={(e) => change(index, 'feedback', e.target.value)}
                    onKeyDown={(e) => nextRowOnEnter(e, index)}
                  />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <FormError error={error} />
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" disabled={saving || !changed}>
            Save marks
          </Button>
          {!paper.released && (
            <Button
              type="button"
              variant="outline"
              disabled={releasing || changed || paper.sat === 0}
              onClick={onRelease}
            >
              Release results
            </Button>
          )}
          <span className="text-sm text-muted-foreground">
            {changed
              ? 'You have unsaved changes.'
              : paper.released
                ? 'Released. Every change is now written to the audit log.'
                : 'Students and parents see nothing until you release the results.'}
          </span>
        </div>
      )}
    </form>
  )
}

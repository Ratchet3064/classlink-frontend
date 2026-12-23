import { Sparkles, Users } from 'lucide-react'
import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { aiOffReason } from '@/features/ai/aiStatus'
import { useAiStatus, useDraftFeedback } from '@/features/ai/api'
import { AiError } from '@/features/ai/components/AiError'
import { FeedbackSuggestionDialog } from '@/features/ai/components/FeedbackSuggestionDialog'
import { formatScore } from '@/lib/format'
import type { AiDraft, MarksGrid } from '@/types/api'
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
 * A student with a saved mark gets a "Suggest" button: the AI drafts feedback the teacher can use.
 */
export function MarksTable({ grid, readOnly, saving, releasing, error, onSave, onRelease }: Props) {
  const { paper, rows } = grid
  const [drafts, setDrafts] = useState<MarkDraft[]>(() => draftsOf(rows))
  const changed = hasChanges(drafts, rows)
  const ai = useAiStatus()
  const draftFeedback = useDraftFeedback()
  const [suggestion, setSuggestion] = useState<{ index: number; draft: AiDraft } | null>(null)

  function suggest(index: number) {
    draftFeedback.mutate(
      { paperId: paper.id, studentId: rows[index].studentId },
      { onSuccess: (draft) => setSuggestion({ index, draft }) },
    )
  }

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
    return <EmptyState icon={Users}>No students were in this class on the paper's date.</EmptyState>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-card p-4">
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
                  <div className="flex gap-1">
                    <Input
                      aria-label={`Feedback for ${row.studentName}`}
                      maxLength={1000}
                      placeholder={drafts[index].score.trim() === '' ? '' : 'Optional'}
                      disabled={drafts[index].score.trim() === ''}
                      value={drafts[index].feedback}
                      onChange={(e) => change(index, 'feedback', e.target.value)}
                      onKeyDown={(e) => nextRowOnEnter(e, index)}
                    />
                    {row.score !== null && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Suggest feedback for ${row.studentName}`}
                        title={aiOffReason(ai.data) ?? 'Suggest feedback (AI)'}
                        disabled={aiOffReason(ai.data) !== null || draftFeedback.isPending}
                        onClick={() => suggest(index)}
                      >
                        <Sparkles />
                      </Button>
                    )}
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <FormError error={error} />
      <AiError error={draftFeedback.error} />
      {draftFeedback.isPending && <p className="text-sm text-muted-foreground">Writing a suggestion…</p>}
      {suggestion && (
        <FeedbackSuggestionDialog
          draft={suggestion.draft}
          onUse={(text) => {
            change(suggestion.index, 'feedback', text)
            setSuggestion(null)
          }}
          onClose={() => setSuggestion(null)}
        />
      )}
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

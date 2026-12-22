import { Users } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { SelectField } from '@/components/SelectField'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCourse, useCourseStudents } from '@/features/courses/api'
import { currentMonth, formatDateTime, formatMonth } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { AiDraft, CourseStudent } from '@/types/api'
import { aiOffReason, isAiNotice } from './aiStatus'
import { useAiStatus, useCourseDrafts, useDraftSummary } from './api'
import { AiBadge } from './components/AiBadge'
import { AiError } from './components/AiError'
import { AiStatusNote } from './components/AiStatusNote'
import { DemoExampleBadge } from './components/DemoExampleBadge'
import { DraftEditor } from './components/DraftEditor'
import { currentDraftByStudent, recentMonths, summaryFactLines } from './drafts'

/**
 * A2: a month's progress summary for each student of a class. The AI drafts them one student at a
 * time; the teacher reads each against the facts, edits it, and approves it (the student and parent
 * are told and see it on My results) or rejects it. Nothing is sent before approval.
 */
export function SummariesPage() {
  const courseId = Number(useParams().id)
  const [params, setParams] = useSearchParams()
  const month = params.get('month') ?? currentMonth()
  const course = useCourse(courseId)
  const students = useCourseStudents(courseId)
  const drafts = useCourseDrafts(courseId, 'PROGRESS_SUMMARY', month)
  const ai = useAiStatus()
  const draftSummary = useDraftSummary()
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [problems, setProblems] = useState<string[]>([])
  const [stoppedBy, setStoppedBy] = useState<Error | null>(null)
  const stop = useRef(false)

  if (course.isPending || students.isPending || drafts.isPending) return <PageLoader />
  if (course.isError) return <FormError error={course.error} />
  if (students.isError) return <FormError error={students.error} />
  if (drafts.isError) return <FormError error={drafts.error} />

  const current = currentDraftByStudent(drafts.data)
  const missing = students.data.filter((s) => !current.has(s.studentId))
  const running = progress !== null

  /** One request per student, one after the other, so the teacher sees progress and can stop. */
  async function draftAll(list: CourseStudent[]) {
    stop.current = false
    setProblems([])
    setStoppedBy(null)
    setProgress({ done: 0, total: list.length })
    for (const [i, s] of list.entries()) {
      if (stop.current) break
      try {
        await draftSummary.mutateAsync({ courseId, studentId: s.studentId, month })
      } catch (error) {
        // No AI, today's AI limit reached or too slow: say so once and stop, there's no point going on.
        if (isAiNotice(error)) {
          setStoppedBy(error)
          break
        }
        const message = error instanceof Error ? error.message : 'Failed'
        setProblems((current) => [...current, `${s.fullName}: ${message}`])
      }
      setProgress({ done: i + 1, total: list.length })
    }
    setProgress(null)
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Progress summaries"
        description={`${course.data.name} · ${formatMonth(month)}`}
        actions={
          <Link to={`/classes/${courseId}`} className={cn(buttonVariants({ variant: 'outline' }))}>
            Back to the class
          </Link>
        }
      />
      <AiStatusNote />
      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-48">
              <SelectField
                id="month"
                label="Month"
                value={month}
                disabled={running}
                onChange={(e) => setParams({ month: e.target.value })}
              >
                {recentMonths(6).map((m) => (
                  <option key={m} value={m}>
                    {formatMonth(m)}
                  </option>
                ))}
              </SelectField>
            </div>
            {progress !== null ? (
              <>
                <span className="text-sm">
                  Drafting {Math.min(progress.done + 1, progress.total)} of {progress.total}…
                </span>
                <Button type="button" variant="outline" onClick={() => (stop.current = true)}>
                  Stop
                </Button>
              </>
            ) : (
              <Button
                type="button"
                disabled={aiOffReason(ai.data) !== null || missing.length === 0}
                onClick={() => draftAll(missing)}
              >
                Draft summaries ({missing.length})
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Each summary is written from that student's attendance in closed sessions and their released papers of the
            month. Check it against the facts, edit it, then approve it: only then do the student and parent see it.
          </p>
          <AiError error={stoppedBy} />
          {problems.length > 0 && (
            <ul className="space-y-0.5 text-sm text-destructive">
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
      {students.data.length === 0 && <EmptyState icon={Users}>No students in this class.</EmptyState>}
      {students.data.map((s) => (
        <StudentSummary
          key={s.studentId}
          student={s}
          draft={current.get(s.studentId)}
          busy={running}
          onDraft={() => draftAll([s])}
        />
      ))}
    </div>
  )
}

function StudentSummary({
  student,
  draft,
  busy,
  onDraft,
}: {
  student: CourseStudent
  draft: AiDraft | undefined
  busy: boolean
  onDraft: () => void
}) {
  const ai = useAiStatus()
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          {student.fullName}
          {draft?.status === 'DRAFT' && <AiBadge />}
          {draft?.status === 'APPROVED' && <Badge>Approved</Badge>}
          {draft?.demoExample && <DemoExampleBadge />}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!draft && (
          <Button type="button" size="sm" variant="outline" disabled={busy || aiOffReason(ai.data) !== null} onClick={onDraft}>
            Draft with AI
          </Button>
        )}
        {draft && (
          <ul className="space-y-0.5 text-xs text-muted-foreground">
            {summaryFactLines(draft.input).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        {draft?.status === 'DRAFT' && (
          <DraftEditor
            key={draft.id}
            draft={draft}
            approveLabel="Approve and send"
            approveHint="The student and parent are told and see it on My results."
          />
        )}
        {draft?.status === 'APPROVED' && (
          <>
            <p className="whitespace-pre-line">{draft.content}</p>
            <p className="text-xs text-muted-foreground">
              Approved {draft.reviewedAt && formatDateTime(draft.reviewedAt)} · shown to the student and parent
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}

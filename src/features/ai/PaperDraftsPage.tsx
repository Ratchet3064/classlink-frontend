import { FileText } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { FormField } from '@/components/FormField'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCourse } from '@/features/courses/api'
import { fieldErrorsOf } from '@/lib/api'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { AiDraft } from '@/types/api'
import { aiOffReason } from './aiStatus'
import { useAiStatus, useCourseDrafts, useDraftPaper } from './api'
import { AiBadge } from './components/AiBadge'
import { AiError } from './components/AiError'
import { AiStatusNote } from './components/AiStatusNote'
import { DemoExampleBadge } from './components/DemoExampleBadge'
import { DraftEditor } from './components/DraftEditor'

/**
 * A3: the AI drafts a paper (questions and a marking guide) from a topic. The teacher edits and
 * approves it, then prints it. It never creates a paper or marks: the teacher does that as usual.
 */
export function PaperDraftsPage() {
  const courseId = Number(useParams().id)
  const course = useCourse(courseId)
  const drafts = useCourseDrafts(courseId, 'PAPER')

  if (course.isPending || drafts.isPending) return <PageLoader />
  if (course.isError) return <FormError error={course.error} />
  if (drafts.isError) return <FormError error={drafts.error} />

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Paper drafts"
        description={`${course.data.name} · ${course.data.subject} · Grade ${course.data.grade}`}
        actions={
          <Link to={`/classes/${courseId}`} className={cn(buttonVariants({ variant: 'outline' }))}>
            Back to the class
          </Link>
        }
      />
      <AiStatusNote />
      <NewPaperDraft courseId={courseId} />
      {drafts.data.length === 0 && <EmptyState icon={FileText}>No paper drafts yet.</EmptyState>}
      {drafts.data.map((d, i) => (
        <PaperDraftCard key={d.id} draft={d} open={i === 0} />
      ))}
    </div>
  )
}

function NewPaperDraft({ courseId }: { courseId: number }) {
  const ai = useAiStatus()
  const draftPaper = useDraftPaper()
  const [topic, setTopic] = useState('')
  const [questions, setQuestions] = useState('5')
  const [maxMarks, setMaxMarks] = useState('50')
  const [notes, setNotes] = useState('')
  const errors = fieldErrorsOf(draftPaper.error)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const body = { topic, questions: Number(questions), maxMarks: Number(maxMarks), notes: notes.trim() || null }
    draftPaper.mutate({ courseId, body }, { onSuccess: () => setTopic('') })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New paper draft</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            id="topic"
            label="Topic"
            required
            maxLength={150}
            placeholder="e.g. Kinematics: motion in a straight line"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            error={errors.topic}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="questions"
              label="Number of questions"
              type="number"
              required
              min={1}
              max={30}
              value={questions}
              onChange={(e) => setQuestions(e.target.value)}
              error={errors.questions}
            />
            <FormField
              id="maxMarks"
              label="Highest possible mark"
              type="number"
              required
              min={1}
              max={1000}
              value={maxMarks}
              onChange={(e) => setMaxMarks(e.target.value)}
              error={errors.maxMarks}
            />
          </div>
          <FormField
            id="notes"
            label="Notes for the AI (optional)"
            maxLength={500}
            placeholder="e.g. two graph questions, one essay question"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            error={errors.notes}
          />
          <AiError error={draftPaper.error} />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={aiOffReason(ai.data) !== null || draftPaper.isPending}>
              {draftPaper.isPending ? 'Writing the paper…' : 'Draft paper'}
            </Button>
            {draftPaper.isPending && (
              <span className="text-sm text-muted-foreground">This can take up to a minute.</span>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function PaperDraftCard({ draft, open }: { draft: AiDraft; open: boolean }) {
  return (
    <Card size="sm">
      <details open={open && draft.status !== 'REJECTED'}>
        <summary className="cursor-pointer px-(--card-spacing)">
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="font-medium">{draft.title}</span>
            {draft.status === 'DRAFT' && <AiBadge />}
            {draft.status === 'APPROVED' && <Badge>Approved</Badge>}
            {draft.demoExample && <DemoExampleBadge />}
            {draft.status === 'REJECTED' && <Badge variant="outline">Rejected</Badge>}
            <span className="text-xs text-muted-foreground">{formatDateTime(draft.createdAt)}</span>
          </span>
        </summary>
        <div className="space-y-3 px-(--card-spacing) pt-3">
          {draft.status === 'DRAFT' && (
            <DraftEditor
              key={draft.id}
              draft={draft}
              rows={16}
              approveLabel="Approve"
              approveHint="Then you can print it."
            />
          )}
          {draft.status !== 'DRAFT' && <p className="whitespace-pre-line">{draft.content}</p>}
          {draft.status === 'APPROVED' && (
            <Link to={`/paper-drafts/${draft.id}/print`} className={cn(buttonVariants({ size: 'sm' }))}>
              Print
            </Link>
          )}
        </div>
      </details>
    </Card>
  )
}

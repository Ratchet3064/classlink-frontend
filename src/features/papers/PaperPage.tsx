import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/api'
import { formatDateTime, formatDay } from '@/lib/format'
import { toast } from '@/lib/toast'
import { useDeletePaper, useMarksGrid, useReleasePaper, useSaveMarks } from './api'
import { MarksTable } from './components/MarksTable'
import { PaperFormDialog } from './components/PaperFormDialog'

/** One paper: its statistics and the marks grid. Office staff can only look. */
export function PaperPage() {
  const id = Number(useParams().id)
  const me = useCurrentUser()
  const navigate = useNavigate()
  const grid = useMarksGrid(id)
  const save = useSaveMarks()
  const release = useReleasePaper()
  const remove = useDeletePaper()
  const [editing, setEditing] = useState(false)
  const canChange = me.role === 'OWNER' || me.role === 'TEACHER'

  if (grid.isPending) return <PageLoader />
  if (grid.isError) return <FormError error={grid.error} />
  const paper = grid.data.paper

  function handleRelease() {
    const text =
      `Release the results of ${paper.title}? The ${paper.sat} student(s) who sat it and their parents ` +
      'will be told. This cannot be undone, and later changes to marks go to the audit log.'
    if (confirm(text)) release.mutate(paper.id, { onSuccess: () => toast.success('Results released') })
  }

  function handleDelete() {
    if (confirm(`Delete ${paper.title}?`)) {
      remove.mutate(paper.id, { onSuccess: () => navigate(`/classes/${paper.courseId}`, { replace: true }) })
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title={
          <>
            {paper.title}{' '}
            {paper.released ? <Badge variant="secondary">Released</Badge> : <Badge variant="outline">Not released</Badge>}
          </>
        }
        description={
          <>
            <Link to={`/classes/${paper.courseId}`} className="hover:underline">
              {paper.courseName}
            </Link>{' '}
            · {formatDay(paper.heldOn)} · out of {paper.maxMarks}
          </>
        }
        actions={
          canChange && (
            <>
              <Button variant="outline" onClick={() => setEditing(true)}>
                Edit
              </Button>
              {!paper.released && paper.sat === 0 && (
                <Button variant="outline" disabled={remove.isPending} onClick={handleDelete}>
                  Delete
                </Button>
              )}
            </>
          )
        }
      />
      <FormError error={remove.error ?? release.error} />

      <Card size="sm">
        <CardContent className="flex flex-wrap gap-x-8 gap-y-1 text-sm">
          <span>
            <span className="text-muted-foreground">Sat </span>
            {paper.sat}
          </span>
          <span>
            <span className="text-muted-foreground">Average </span>
            {paper.average ?? '–'}
          </span>
          <span>
            <span className="text-muted-foreground">Highest </span>
            {paper.highest ?? '–'}
          </span>
          <span>
            <span className="text-muted-foreground">Lowest </span>
            {paper.lowest ?? '–'}
          </span>
          {paper.releasedAt && (
            <span>
              <span className="text-muted-foreground">Released </span>
              {formatDateTime(paper.releasedAt)}
            </span>
          )}
        </CardContent>
      </Card>

      <MarksTable
        key={grid.dataUpdatedAt}
        grid={grid.data}
        readOnly={!canChange}
        saving={save.isPending}
        releasing={release.isPending}
        error={save.error}
        onSave={(body) => save.mutate({ id: paper.id, body }, { onSuccess: () => toast.success('Marks saved') })}
        onRelease={handleRelease}
      />

      {editing && <PaperFormDialog courseId={paper.courseId} paper={paper} onClose={() => setEditing(false)} />}
    </div>
  )
}

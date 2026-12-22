import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { FormError } from '@/components/FormError'
import { PageLoader } from '@/components/PageLoader'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useCourse } from '@/features/courses/api'
import { cn } from '@/lib/utils'
import { useDraft } from './api'
import { splitMarkingGuide } from './drafts'

/** An approved paper draft on plain A4, with or without the marking guide. */
export function PaperDraftPrintPage() {
  const draft = useDraft(Number(useParams().id))
  const [withGuide, setWithGuide] = useState(false)

  if (draft.isPending) return <PageLoader />
  if (draft.isError) return <FormError error={draft.error} />
  const d = draft.data
  if (d.status !== 'APPROVED' || d.courseId === null) {
    return <p className="text-muted-foreground">Approve this draft before printing it.</p>
  }
  const { questions, guide } = splitMarkingGuide(d.content)

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <Button type="button" onClick={() => window.print()}>
          Print
        </Button>
        <Link to={`/classes/${d.courseId}/paper-drafts`} className={cn(buttonVariants({ variant: 'outline' }))}>
          Back
        </Link>
        {guide && (
          <div className="flex items-center gap-2">
            <Checkbox id="withGuide" checked={withGuide} onCheckedChange={(checked) => setWithGuide(checked === true)} />
            <Label htmlFor="withGuide">Include the marking guide</Label>
          </div>
        )}
      </div>
      <PaperSheet courseId={d.courseId} title={d.title} questions={questions} guide={withGuide ? guide : ''} />
    </div>
  )
}

function PaperSheet({ courseId, title, questions, guide }: { courseId: number; title: string; questions: string; guide: string }) {
  const course = useCourse(courseId)
  return (
    <article className="space-y-4 rounded-lg border bg-white p-8 text-black print:border-0 print:p-0">
      <header className="space-y-1 border-b pb-3 text-center">
        <p className="text-lg font-semibold">{course.data?.name}</p>
        <p>{title}</p>
        <p className="flex justify-between pt-3 text-sm">
          <span>Name: ______________________</span>
          <span>Index no: ____________</span>
        </p>
      </header>
      <p className="whitespace-pre-line">{questions}</p>
      {guide && <p className="whitespace-pre-line border-t pt-4 break-before-page">{guide}</p>}
    </article>
  )
}

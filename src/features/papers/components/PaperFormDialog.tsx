import { useState, type FormEvent } from 'react'
import { FormError } from '@/components/FormError'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { fieldErrorsOf } from '@/lib/api'
import { today } from '@/lib/format'
import type { Paper } from '@/types/api'
import { useCreatePaper, useUpdatePaper } from '../api'

/** New paper for a class, or change an existing paper's title, date or highest mark. */
export function PaperFormDialog({
  courseId,
  paper,
  onClose,
  onCreated,
}: {
  courseId: number
  paper?: Paper
  onClose: () => void
  onCreated?: (paper: Paper) => void
}) {
  const create = useCreatePaper()
  const update = useUpdatePaper()
  const mutation = paper ? update : create
  const [title, setTitle] = useState(paper?.title ?? '')
  const [heldOn, setHeldOn] = useState(paper?.heldOn ?? today())
  const [maxMarks, setMaxMarks] = useState(paper ? String(paper.maxMarks) : '100')
  const errors = fieldErrorsOf(mutation.error)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const body = { title, heldOn, maxMarks: Number(maxMarks) }
    if (paper) {
      update.mutate({ id: paper.id, body }, { onSuccess: onClose })
    } else {
      create.mutate({ courseId, body }, { onSuccess: (created) => (onCreated ? onCreated(created) : onClose()) })
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{paper ? 'Edit paper' : 'New paper'}</DialogTitle>
          </DialogHeader>
          <FormField
            id="paperTitle"
            label="Title"
            required
            maxLength={150}
            placeholder="e.g. Unit test 3"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="paperHeldOn"
              label="Date"
              type="date"
              required
              value={heldOn}
              onChange={(e) => setHeldOn(e.target.value)}
              error={errors.heldOn}
              hint="The grid lists the students in the class on this day."
            />
            <FormField
              id="paperMaxMarks"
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
          <FormError error={mutation.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {paper ? 'Save' : 'Create paper'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

import { useState, type FormEvent } from 'react'
import { FormError } from '@/components/FormError'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { fieldErrorsOf } from '@/lib/api'
import { formatDay } from '@/lib/format'
import type { ClassSession } from '@/types/api'
import { useCancelSession } from '../api'

export function CancelSessionDialog({ session, onClose }: { session: ClassSession; onClose: () => void }) {
  const cancel = useCancelSession()
  const [reason, setReason] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    cancel.mutate({ id: session.id, reason }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Cancel session</DialogTitle>
            <DialogDescription>
              {session.courseName}, {formatDay(session.date)}, {session.startTime}. This can't be undone.
            </DialogDescription>
          </DialogHeader>
          <FormField
            id="cancelReason"
            label="Reason"
            hint="Students and parents see this on their timetable."
            required
            maxLength={255}
            placeholder="e.g. The teacher is ill"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={fieldErrorsOf(cancel.error).reason}
          />
          <FormError error={cancel.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Keep session
            </Button>
            <Button type="submit" disabled={cancel.isPending}>
              Cancel session
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

import { useState, type FormEvent } from 'react'
import { FormError } from '@/components/FormError'
import { FormField } from '@/components/FormField'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useHalls } from '@/features/courses/api'
import { fieldErrorsOf } from '@/lib/api'
import { formatDay, today } from '@/lib/format'
import type { ClassSession } from '@/types/api'
import { useMoveSession } from '../api'

/** A new date, time or hall for one session. The weekly timetable stays as it is. */
export function MoveSessionDialog({ session, onClose }: { session: ClassSession; onClose: () => void }) {
  const move = useMoveSession()
  const halls = useHalls()
  const [date, setDate] = useState(session.date)
  const [startTime, setStartTime] = useState(session.startTime)
  const [endTime, setEndTime] = useState(session.endTime)
  const [hallId, setHallId] = useState(session.hallId ? String(session.hallId) : '')
  const [reason, setReason] = useState('')
  const errors = fieldErrorsOf(move.error)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const body = { date, startTime, endTime, hallId: hallId ? Number(hallId) : null, reason }
    move.mutate({ id: session.id, body }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Move session</DialogTitle>
            <DialogDescription>
              {session.courseName}, {formatDay(session.date)}, {session.startTime}. Only this session moves; the weekly
              timetable stays the same.
            </DialogDescription>
          </DialogHeader>
          <FormField
            id="moveDate"
            label="New date"
            type="date"
            required
            min={today()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            error={errors.date}
          />
          <div className="grid grid-cols-2 gap-3">
            <FormField
              id="moveStart"
              label="Starts"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              error={errors.startTime}
            />
            <FormField
              id="moveEnd"
              label="Ends"
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              error={errors.endTime}
            />
          </div>
          <SelectField id="moveHall" label="Hall" value={hallId} onChange={(e) => setHallId(e.target.value)}>
            <option value="">No hall</option>
            {halls.data?.map((hall) => (
              <option key={hall.id} value={hall.id}>
                {hall.name}
              </option>
            ))}
          </SelectField>
          <FormField
            id="moveReason"
            label="Reason"
            hint="Students and parents see this on their timetable."
            required
            maxLength={255}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={errors.reason}
          />
          <FormError error={move.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button type="submit" disabled={move.isPending}>
              Move session
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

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
import { formatMoney, formatMonth } from '@/lib/format'
import type { Invoice } from '@/types/api'
import { useWaiveInvoice } from '../api'

/** Waiving needs a reason; the backend writes it to the audit log. */
export function WaiveDialog({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const waive = useWaiveInvoice()
  const [reason, setReason] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    waive.mutate({ id: invoice.id, reason }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Waive fee</DialogTitle>
            <DialogDescription>
              {invoice.studentName}, {invoice.courseName}, {formatMonth(invoice.month)}: {formatMoney(invoice.amount)}.
              This can't be undone, and the owner sees it in the audit log.
            </DialogDescription>
          </DialogHeader>
          <FormField
            id="waiveReason"
            label="Reason"
            required
            maxLength={255}
            placeholder="e.g. Scholarship"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            error={fieldErrorsOf(waive.error).reason}
          />
          <FormError error={waive.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={waive.isPending}>
              Waive fee
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

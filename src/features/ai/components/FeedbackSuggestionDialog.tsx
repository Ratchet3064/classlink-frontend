import { useState } from 'react'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import type { AiDraft } from '@/types/api'
import { useApproveDraft, useRejectDraft } from '../api'
import { AiBadge } from './AiBadge'

/**
 * A3: the AI's feedback suggestion for one mark. "Use" approves the (edited) text and puts it in the
 * grid's feedback box; the teacher still presses Save marks. "Discard" rejects it.
 */
export function FeedbackSuggestionDialog({
  draft,
  onUse,
  onClose,
}: {
  draft: AiDraft
  onUse: (text: string) => void
  onClose: () => void
}) {
  const [text, setText] = useState(draft.content)
  const approve = useApproveDraft()
  const reject = useRejectDraft()
  const busy = approve.isPending || reject.isPending

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Feedback for {draft.studentName} <AiBadge />
          </DialogTitle>
          <DialogDescription>Edit it as you like. It goes in the feedback box; then save the marks.</DialogDescription>
        </DialogHeader>
        <Textarea
          aria-label="Suggested feedback"
          rows={4}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <FormError error={approve.error ?? reject.error} />
        <DialogFooter>
          <Button type="button" variant="outline" disabled={busy} onClick={() => reject.mutate(draft.id, { onSuccess: onClose })}>
            Discard
          </Button>
          <Button
            type="button"
            disabled={busy || text.trim() === ''}
            onClick={() => approve.mutate({ id: draft.id, content: text }, { onSuccess: () => onUse(text.trim()) })}
          >
            Use
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

import { useState } from 'react'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import type { AiDraft } from '@/types/api'
import { useApproveDraft, useEditDraft, useRejectDraft } from '../api'

type Props = {
  draft: AiDraft
  /** e.g. "Approve and send" for summaries, "Approve" for papers. */
  approveLabel: string
  /** What approving does, shown next to the buttons. */
  approveHint: string
  /** Rows of the text box. */
  rows?: number
}

/**
 * The teacher's review of one draft: edit the text, then save it for later, approve it (the edited
 * text is what is kept) or reject it. The parent gives it a new key when the draft changes.
 */
export function DraftEditor({ draft, approveLabel, approveHint, rows = 6 }: Props) {
  const [text, setText] = useState(draft.content)
  const edit = useEditDraft()
  const approve = useApproveDraft()
  const reject = useRejectDraft()
  const busy = edit.isPending || approve.isPending || reject.isPending
  const changed = text.trim() !== draft.content.trim()

  return (
    <div className="space-y-2">
      <Textarea
        aria-label={`Text of ${draft.title}`}
        rows={rows}
        maxLength={10000}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <FormError error={edit.error ?? approve.error ?? reject.error} />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          disabled={busy || text.trim() === ''}
          onClick={() => approve.mutate({ id: draft.id, content: text })}
        >
          {approveLabel}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={busy || !changed || text.trim() === ''}
          onClick={() => edit.mutate({ id: draft.id, content: text })}
        >
          Save changes
        </Button>
        <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => reject.mutate(draft.id)}>
          Reject
        </Button>
        <span className="text-sm text-muted-foreground">{approveHint}</span>
      </div>
    </div>
  )
}

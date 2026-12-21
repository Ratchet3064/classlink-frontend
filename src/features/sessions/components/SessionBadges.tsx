import { Badge } from '@/components/ui/badge'
import type { SessionStatus } from '@/types/api'

type Props = { session: { status: SessionStatus; moved: boolean; notMarked?: boolean } }

/** The labels of a session. A normal coming session has none. */
export function SessionBadges({ session }: Props) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {session.status === 'CANCELLED' && <Badge variant="destructive">Cancelled</Badge>}
      {session.moved && <Badge variant="secondary">Moved</Badge>}
      {session.status === 'CLOSED' && <Badge variant="outline">Closed</Badge>}
      {session.notMarked && <Badge variant="destructive">Not marked</Badge>}
    </span>
  )
}

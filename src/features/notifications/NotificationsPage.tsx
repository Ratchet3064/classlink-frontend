import { Bell } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Pager } from '@/components/Pager'
import { Button } from '@/components/ui/button'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { AppNotification } from '@/types/api'
import { useMarkAllRead, useMarkRead, useNotifications, useUnreadCount } from './api'
import { NOTIFICATION_LINKS } from './links'

/** STUDENT, PARENT: absences, cancelled and moved classes, overdue fees. Newest first. */
export function NotificationsPage() {
  const [page, setPage] = useState(0)
  const notifications = useNotifications(page)
  const unread = useUnreadCount()
  const markRead = useMarkRead()
  const markAllRead = useMarkAllRead()
  const navigate = useNavigate()

  if (notifications.isPending) return <PageLoader />
  if (notifications.isError) return <FormError error={notifications.error} />

  function open(notification: AppNotification) {
    if (!notification.read) markRead.mutate(notification.id)
    navigate(NOTIFICATION_LINKS[notification.type])
  }

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Notifications"
        description="Absences, cancelled and moved classes, and overdue fees"
        actions={
          (unread.data ?? 0) > 0 && (
            <Button variant="outline" onClick={() => markAllRead.mutate()} disabled={markAllRead.isPending}>
              Mark all as read
            </Button>
          )
        }
      />
      <FormError error={markAllRead.error} />
      {notifications.data.items.length === 0 ? (
        <EmptyState icon={Bell}>No notifications yet.</EmptyState>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {notifications.data.items.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => open(n)}
                className={cn('w-full space-y-1 p-4 text-left hover:bg-muted', !n.read && 'bg-muted/50')}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className={cn(!n.read && 'font-semibold')}>
                    {!n.read && <span className="mr-2 inline-block size-2 rounded-full bg-foreground" aria-label="Unread" />}
                    {n.title}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</span>
                </div>
                <p className="text-sm text-muted-foreground">{n.body}</p>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Pager data={notifications.data} onChange={setPage} />
    </div>
  )
}

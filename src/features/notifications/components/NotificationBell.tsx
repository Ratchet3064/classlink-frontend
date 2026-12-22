import { Bell } from 'lucide-react'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useUnreadCount } from '../api'

/** In the top bar: a bell with the number of unread notifications, linking to the list. */
export function NotificationBell() {
  const unread = useUnreadCount()
  const count = unread.data ?? 0

  return (
    <Link
      to="/notifications"
      aria-label={count > 0 ? `Notifications, ${count} unread` : 'Notifications'}
      className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'relative')}
    >
      <Bell />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-status-bad px-1 text-xs font-medium text-background">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  )
}

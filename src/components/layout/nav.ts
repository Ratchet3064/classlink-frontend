import { KeyRound, LayoutDashboard, type LucideIcon } from 'lucide-react'
import type { Role } from '@/types/api'

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  /** Which roles see this item in the sidebar. */
  roles: Role[]
}

const EVERYONE: Role[] = ['OWNER', 'STAFF', 'TEACHER', 'STUDENT', 'PARENT']

/** The sidebar menu. Later milestones add items here (Classes, Students, Fees, ...). */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: EVERYONE },
  { to: '/account/password', label: 'Change password', icon: KeyRound, roles: EVERYONE },
]

export function navItemsFor(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role))
}

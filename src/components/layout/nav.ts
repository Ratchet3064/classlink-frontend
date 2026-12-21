import {
  Building2,
  CalendarDays,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  School,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '@/types/api'

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  /** Which roles see this item in the sidebar. */
  roles: Role[]
}

const EVERYONE: Role[] = ['OWNER', 'STAFF', 'TEACHER', 'STUDENT', 'PARENT']

/** The sidebar menu. Later milestones add items here (Fees, Attendance, ...). */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: EVERYONE },
  { to: '/students', label: 'Students', icon: GraduationCap, roles: ['OWNER', 'STAFF'] },
  { to: '/classes', label: 'Classes', icon: School, roles: ['OWNER', 'STAFF', 'TEACHER'] },
  { to: '/timetable', label: 'Timetable', icon: CalendarDays, roles: ['TEACHER', 'STUDENT', 'PARENT'] },
  { to: '/halls', label: 'Halls', icon: Building2, roles: ['OWNER', 'STAFF'] },
  { to: '/staff', label: 'Staff', icon: UsersRound, roles: ['OWNER'] },
  { to: '/account/password', label: 'Change password', icon: KeyRound, roles: EVERYONE },
]

export function navItemsFor(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role))
}

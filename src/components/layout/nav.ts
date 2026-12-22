import {
  Award,
  Banknote,
  Bell,
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  FileText,
  GraduationCap,
  HandCoins,
  History,
  KeyRound,
  LayoutDashboard,
  School,
  Settings,
  TriangleAlert,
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
  /** Highlight only on this exact page, because another item's path starts with this one. */
  end?: boolean
}

const EVERYONE: Role[] = ['OWNER', 'STAFF', 'TEACHER', 'STUDENT', 'PARENT']

/** The sidebar menu. Later milestones add items here (Papers, Reports, ...). */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: EVERYONE, end: true },
  { to: '/students', label: 'Students', icon: GraduationCap, roles: ['OWNER', 'STAFF'] },
  { to: '/classes', label: 'Classes', icon: School, roles: ['OWNER', 'STAFF', 'TEACHER'] },
  { to: '/sessions', label: 'Sessions', icon: CalendarClock, roles: ['OWNER', 'STAFF', 'TEACHER'] },
  { to: '/at-risk', label: 'At-risk students', icon: TriangleAlert, roles: ['OWNER', 'STAFF', 'TEACHER'] },
  { to: '/timetable', label: 'Timetable', icon: CalendarDays, roles: ['TEACHER', 'STUDENT', 'PARENT'] },
  { to: '/my-attendance', label: 'My attendance', icon: CalendarCheck, roles: ['STUDENT', 'PARENT'] },
  { to: '/my-results', label: 'My results', icon: Award, roles: ['STUDENT', 'PARENT'] },
  { to: '/my-materials', label: 'Materials', icon: FileText, roles: ['STUDENT', 'PARENT'] },
  { to: '/fees', label: 'Fees', icon: Banknote, roles: ['OWNER', 'STAFF'], end: true },
  { to: '/fees/collect', label: 'Collect fees', icon: HandCoins, roles: ['OWNER', 'STAFF'] },
  { to: '/my-fees', label: 'My fees', icon: Banknote, roles: ['STUDENT', 'PARENT'] },
  { to: '/notifications', label: 'Notifications', icon: Bell, roles: ['STUDENT', 'PARENT'] },
  { to: '/halls', label: 'Halls', icon: Building2, roles: ['OWNER', 'STAFF'] },
  { to: '/staff', label: 'Staff', icon: UsersRound, roles: ['OWNER'] },
  { to: '/audit-log', label: 'Audit log', icon: History, roles: ['OWNER'] },
  { to: '/settings', label: 'Settings', icon: Settings, roles: ['OWNER'] },
  { to: '/account/password', label: 'Change password', icon: KeyRound, roles: EVERYONE },
]

export function navItemsFor(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role))
}

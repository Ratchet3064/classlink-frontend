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

/** A heading in the sidebar with its items; title null = no heading (the top of the menu). */
export type NavGroup = { title: string | null; items: NavItem[] }

const EVERYONE: Role[] = ['OWNER', 'STAFF', 'TEACHER', 'STUDENT', 'PARENT']

/** The sidebar menu, in groups. Change password and Log out are in the user menu (top bar). */
export const NAV_GROUPS: NavGroup[] = [
  {
    title: null,
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: EVERYONE, end: true },
      { to: '/notifications', label: 'Notifications', icon: Bell, roles: ['STUDENT', 'PARENT'] },
    ],
  },
  {
    title: 'Teaching',
    items: [
      { to: '/students', label: 'Students', icon: GraduationCap, roles: ['OWNER', 'STAFF'] },
      { to: '/classes', label: 'Classes', icon: School, roles: ['OWNER', 'STAFF', 'TEACHER'] },
      { to: '/sessions', label: 'Sessions', icon: CalendarClock, roles: ['OWNER', 'STAFF', 'TEACHER'] },
      { to: '/at-risk', label: 'At-risk students', icon: TriangleAlert, roles: ['OWNER', 'STAFF', 'TEACHER'] },
      { to: '/timetable', label: 'Timetable', icon: CalendarDays, roles: ['TEACHER', 'STUDENT', 'PARENT'] },
      { to: '/my-attendance', label: 'My attendance', icon: CalendarCheck, roles: ['STUDENT', 'PARENT'] },
      { to: '/my-results', label: 'My results', icon: Award, roles: ['STUDENT', 'PARENT'] },
      { to: '/my-materials', label: 'Materials', icon: FileText, roles: ['STUDENT', 'PARENT'] },
    ],
  },
  {
    title: 'Money',
    items: [
      { to: '/fees', label: 'Fees', icon: Banknote, roles: ['OWNER', 'STAFF'], end: true },
      { to: '/fees/collect', label: 'Collect fees', icon: HandCoins, roles: ['OWNER', 'STAFF'] },
      { to: '/my-fees', label: 'My fees', icon: Banknote, roles: ['STUDENT', 'PARENT'] },
    ],
  },
  {
    title: 'Admin',
    items: [
      { to: '/halls', label: 'Halls', icon: Building2, roles: ['OWNER', 'STAFF'] },
      { to: '/staff', label: 'Staff', icon: UsersRound, roles: ['OWNER'] },
      { to: '/audit-log', label: 'Audit log', icon: History, roles: ['OWNER'] },
      { to: '/settings', label: 'Settings', icon: Settings, roles: ['OWNER'] },
    ],
  },
]

/** All the pages this role sees, in menu order (the dashboard's quick links). */
export function navItemsFor(role: Role): NavItem[] {
  return navGroupsFor(role).flatMap((g) => g.items)
}

/** The groups this role sees, each with only its items; empty groups are left out. */
export function navGroupsFor(role: Role): NavGroup[] {
  return NAV_GROUPS.map((g) => ({ title: g.title, items: g.items.filter((item) => item.roles.includes(role)) })).filter(
    (g) => g.items.length > 0,
  )
}

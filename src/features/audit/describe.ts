import { formatDay, formatMoney, formatMonth } from '@/lib/format'
import type { AuditLogEntry } from '@/types/api'

const ACTION_LABELS: Record<string, string> = {
  FEE_WAIVED: 'Fee waived',
  SESSION_CANCELLED: 'Session cancelled',
  SESSION_MOVED: 'Session moved',
  ATTENDANCE_CHANGED: 'Attendance changed',
  USER_ACTIVATED: 'Account activated',
  USER_DEACTIVATED: 'Account deactivated',
  MARK_CHANGED: 'Mark changed after release',
  SETTINGS_CHANGED: 'Settings changed',
}

type Values = Record<string, unknown>

/** Later milestones add labels above; until then an unknown action is shown as it is. */
export function describeAction(entry: AuditLogEntry): string {
  return ACTION_LABELS[entry.action] ?? entry.action
}

/** What was changed: a person's name, or for a fee "RO-00001, Physics, December 2026, LKR 2,500.00", for a mark "RO-00001, Physics: Unit test 1". */
export function describeSubject(entry: AuditLogEntry): string {
  if (entry.entityName) return entry.entityName
  if (entry.entityType === 'fee_invoice') {
    const v = parse(entry.newValue)
    return [v.student, v.class, formatMonth(String(v.month)), formatMoney(Number(v.amount))].join(', ')
  }
  if (entry.entityType === 'course_session') {
    const v = parse(entry.oldValue)
    return `${v.class}, ${formatDay(String(v.date))}`
  }
  if (entry.entityType === 'attendance') {
    const v = parse(entry.newValue)
    return `${v.student}, ${v.class}, ${formatDay(String(v.date))}`
  }
  if (entry.entityType === 'mark') {
    const v = parse(entry.newValue)
    return `${v.student}, ${v.paper}`
  }
  if (entry.entityType === 'institute') return 'Institute settings'
  return `${entry.entityType} ${entry.entityId}`
}

/** Only the values that differ: ["status: UNPAID → WAIVED"]. */
export function describeChanges(entry: AuditLogEntry): string[] {
  const before = parse(entry.oldValue)
  const after = parse(entry.newValue)
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])]
  return keys.filter((k) => before[k] !== after[k]).map((k) => `${k}: ${show(before[k])} → ${show(after[k])}`)
}

function parse(json: string | null): Values {
  return json ? (JSON.parse(json) as Values) : {}
}

function show(value: unknown): string {
  if (value === true) return 'yes'
  if (value === false) return 'no'
  return value === undefined || value === null ? 'none' : String(value)
}

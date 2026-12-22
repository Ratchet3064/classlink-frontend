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

/** Plain words for the field names the backend writes (others: "someField" -> "some field"). */
const FIELD_LABELS: Record<string, string> = {
  showRank: 'show rank to students and parents',
}

/** Only the values that differ, in plain words: ["status: Unpaid → Waived", "date: Sat, 26 Dec 2026 → Sun, 27 Dec 2026"]. */
export function describeChanges(entry: AuditLogEntry): string[] {
  const before = parse(entry.oldValue)
  const after = parse(entry.newValue)
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])]
  return keys
    .filter((k) => before[k] !== after[k])
    .map((k) => `${fieldLabel(k)}: ${show(k, before[k])} → ${show(k, after[k])}`)
}

function parse(json: string | null): Values {
  return json ? (JSON.parse(json) as Values) : {}
}

function fieldLabel(key: string): string {
  return FIELD_LABELS[key] ?? key.replace(/([A-Z])/g, ' $1').toLowerCase()
}

/** One value, shown the way the rest of the app shows it. */
function show(key: string, value: unknown): string {
  if (value === undefined || value === null || value === '') return 'none'
  if (value === true) return 'yes'
  if (value === false) return 'no'
  const text = String(value)
  if (key === 'date') return formatDay(text)
  if (key === 'month') return formatMonth(text)
  if (key === 'amount') return formatMoney(Number(value))
  if (key === 'time') return text.replace('-', '–') // "08:00-10:00" -> "08:00–10:00"
  if (/^[A-Z][A-Z _]*$/.test(text)) return text.charAt(0) + text.slice(1).toLowerCase().replace(/_/g, ' ') // CANCELLED -> Cancelled
  return text
}

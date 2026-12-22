import { DAY_LABELS, type ScheduleSlot } from '@/types/api'

const money = new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 })

/** 2500 -> "LKR 2,500.00" */
export function formatMoney(amount: number): string {
  return money.format(amount)
}

/** "Saturday 08:00–10:00" */
export function formatSlot(slot: Pick<ScheduleSlot, 'dayOfWeek' | 'startTime' | 'endTime'>): string {
  return `${DAY_LABELS[slot.dayOfWeek]} ${slot.startTime}–${slot.endTime}`
}

/** "Sat 08:00, Wed 15:30" for tables. */
export function formatScheduleShort(slots: ScheduleSlot[]): string {
  return slots.map((s) => `${DAY_LABELS[s.dayOfWeek].slice(0, 3)} ${s.startTime}`).join(', ')
}

/** 2026-03-01 -> "1 Mar 2026" */
export function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "2026-12-21T14:05:33" -> "21 Dec 2026, 14:05". The backend sends Sri Lankan time; it is shown as it is. */
export function formatDateTime(isoDateTime: string): string {
  return `${formatDate(isoDateTime.slice(0, 10))}, ${isoDateTime.slice(11, 16)}`
}

/** "2026-12" -> "December 2026" */
export function formatMonth(month: string): string {
  return new Date(`${month}-01T00:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

/** Today in Sri Lanka, as "YYYY-MM-DD" (the same zone the backend uses). */
export function today(): string {
  // The Swedish format happens to be ISO: "2026-12-21".
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Colombo' })
}

/** addDays("2026-12-31", 1) -> "2027-01-01" */
export function addDays(date: string, count: number): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + count)).toISOString().slice(0, 10)
}

/** This month in Sri Lanka, as "YYYY-MM". */
export function currentMonth(): string {
  return today().slice(0, 7)
}

/** addMonths("2026-12", 1) -> "2027-01" */
export function addMonths(month: string, count: number): string {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(Date.UTC(year, monthNumber - 1 + count, 1)).toISOString().slice(0, 7)
}

/** "2026-12-26" -> "Sat, 26 Dec 2026" */
export function formatDay(date: string): string {
  const weekday = new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short' })
  return `${weekday}, ${formatDate(date)}`
}

/** A mark: 41 -> "41", 41.5 -> "41.5"; null (did not sit) -> "Absent". */
export function formatScore(score: number | null): string {
  return score === null ? 'Absent' : String(score)
}

/** 82.5 -> "82.5%"; null -> "–". */
export function formatPercent(percent: number | null): string {
  return percent === null ? '–' : `${percent}%`
}

/** 2_400_000 -> "2.3 MB", 52_000 -> "51 KB" */
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-12" -> "Dec" (chart axes). A fixed list: some browsers write September as "Sept". */
export function formatMonthShort(month: string): string {
  return SHORT_MONTHS[Number(month.slice(5, 7)) - 1]
}

/** 125000 -> "125K" (chart axes; the tables give the exact amount) */
export function formatCompact(amount: number): string {
  return new Intl.NumberFormat('en-GB', { notation: 'compact' }).format(amount)
}

/** 16000 -> "16,000", 2500.5 -> "2,500.50", 0 -> "–" (tables whose heading already says LKR) */
export function formatAmount(amount: number): string {
  if (amount === 0) return '–'
  return amount.toLocaleString('en-GB', { minimumFractionDigits: amount % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })
}

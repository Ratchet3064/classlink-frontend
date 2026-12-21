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

/** This month in Sri Lanka, as "YYYY-MM" (the same zone the backend uses). */
export function currentMonth(): string {
  // The Swedish format happens to be ISO: "2026-12-21".
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Colombo' }).slice(0, 7)
}

/** addMonths("2026-12", 1) -> "2027-01" */
export function addMonths(month: string, count: number): string {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(Date.UTC(year, monthNumber - 1 + count, 1)).toISOString().slice(0, 7)
}

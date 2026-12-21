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

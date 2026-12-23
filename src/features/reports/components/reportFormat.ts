import { addDays, today } from '@/lib/format'

/** "▲ 4.5" / "▼ 2.0" / "no change"; null when either side has no figure. */
export function changeText(now: number | null, before: number | null): string | null {
  if (now === null || before === null) return null
  const difference = Math.round((now - before) * 10) / 10
  if (difference === 0) return 'no change'
  return `${difference > 0 ? '▲' : '▼'} ${Math.abs(difference).toFixed(1)}`
}

/** Cuts a long class name for a chart label: "2027 A/L Combined Maths – The…". The table shows it in full. */
export function shorten(text: string, max = 48): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

/** True while the week that starts on this Monday has not ended yet, so its figure is "so far". */
export function weekIsRunning(weekStart: string): boolean {
  return addDays(weekStart, 6) >= today()
}

/** "▲ 4.5" / "▼ 2.0" / "no change"; null when either side has no figure. */
export function changeText(now: number | null, before: number | null): string | null {
  if (now === null || before === null) return null
  const difference = Math.round((now - before) * 10) / 10
  if (difference === 0) return 'no change'
  return `${difference > 0 ? '▲' : '▼'} ${Math.abs(difference).toFixed(1)}`
}

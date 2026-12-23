import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'

/** One headline figure: a label, a big number and a short note. `warn` colours the note as a problem. */
export function StatCard({ label, value, note, warn = false }: { label: string; value: string; note?: string; warn?: boolean }) {
  return (
    <Card size="sm" className="h-full">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
      </CardHeader>
      {note && (
        <CardContent className={warn ? 'text-sm text-status-bad' : 'text-sm text-muted-foreground'}>{note}</CardContent>
      )}
    </Card>
  )
}

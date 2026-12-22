import { DemoExampleBadge } from '@/features/ai/components/DemoExampleBadge'
import { formatMonth } from '@/lib/format'
import type { CourseResults } from '@/types/api'

/**
 * The teacher's monthly progress summaries (only ones the teacher approved): the newest in full,
 * earlier months folded away.
 */
export function TeacherSummaries({ summaries }: { summaries: CourseResults['summaries'] }) {
  const [latest, ...earlier] = summaries
  return (
    <div className="space-y-2 rounded-lg bg-muted p-3">
      <p className="flex flex-wrap items-center gap-2 font-medium">
        Teacher's summary for {formatMonth(latest.month)}
        {latest.demoExample && <DemoExampleBadge />}
      </p>
      <p className="whitespace-pre-line">{latest.content}</p>
      {earlier.length > 0 && (
        <details>
          <summary className="cursor-pointer text-muted-foreground">Earlier summaries</summary>
          <div className="space-y-2 pt-2">
            {earlier.map((s) => (
              <div key={s.month}>
                <p className="font-medium">{formatMonth(s.month)}</p>
                <p className="whitespace-pre-line">{s.content}</p>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

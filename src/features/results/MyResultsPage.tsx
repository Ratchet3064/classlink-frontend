import { GraduationCap } from 'lucide-react'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/api'
import { formatDate, formatPercent, formatScore } from '@/lib/format'
import { useMyResults } from './api'
import { ProgressChart } from './components/ProgressChart'
import { TeacherSummaries } from './components/TeacherSummaries'
import { rankText } from './components/progress'

/** Released results per class: the student's own, or each child's for a parent. Made for a phone. */
export function MyResultsPage() {
  const me = useCurrentUser()
  const results = useMyResults()

  if (results.isPending) return <PageLoader />
  if (results.isError) return <FormError error={results.error} />
  const withPapers = results.data.filter((c) => c.papers.length > 0 || c.summaries.length > 0)

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="My results"
        description={
          me.role === 'PARENT'
            ? "Your children's marks and the teacher's monthly summaries"
            : "Your marks and the teacher's monthly summaries"
        }
      />
      {withPapers.length === 0 && <EmptyState icon={GraduationCap}>No results yet.</EmptyState>}
      {withPapers.map((c) => (
        <Card key={`${c.studentId}-${c.courseId}`} size="sm">
          <CardHeader>
            <CardTitle>{c.courseName}</CardTitle>
            {me.role === 'PARENT' && <CardDescription>For {c.studentName}</CardDescription>}
          </CardHeader>
          <CardContent className="space-y-3">
            {c.summaries.length > 0 && <TeacherSummaries summaries={c.summaries} />}
            {c.papers.length >= 2 && <ProgressChart papers={c.papers} studentName={c.studentName} height={200} />}
            <ul className="divide-y text-sm">
              {[...c.papers].reverse().map((p) => (
                <li key={p.paperId} className="space-y-0.5 py-2 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-medium">{p.title}</p>
                    <p className="shrink-0">
                      {p.score === null ? formatScore(null) : `${p.score} / ${p.maxMarks} (${formatPercent(p.percent)})`}
                    </p>
                  </div>
                  <p className="text-muted-foreground">
                    {[formatDate(p.heldOn), `class average ${formatPercent(p.classAveragePercent)}`, rankText(p)]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {p.feedback && <p className="italic">“{p.feedback}”</p>}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

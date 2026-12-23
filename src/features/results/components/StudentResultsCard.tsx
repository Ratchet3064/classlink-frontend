import { FileText } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { SectionLoader } from '@/components/PageLoader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPercent, formatScore } from '@/lib/format'
import { useStudentResults } from '../api'

/** On the student's page: the latest papers in each class, with a link to the progress chart. */
export function StudentResultsCard({ studentId }: { studentId: number }) {
  const results = useStudentResults(studentId)
  const withPapers = results.data?.filter((c) => c.papers.length > 0)
  return (
    <Card>
      <CardHeader>
        <CardTitle>Results</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {results.isPending && <SectionLoader />}
        <FormError error={results.error} />
        {withPapers?.length === 0 && <EmptyState icon={FileText} compact>No papers yet.</EmptyState>}
        {withPapers?.map((c) => (
          <div key={c.courseId} className="space-y-1 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-medium">{c.courseName}</p>
              <Link to={`/classes/${c.courseId}/students/${studentId}/results`} className="hover:underline">
                Progress
              </Link>
            </div>
            <ul className="divide-y">
              {[...c.papers]
                .reverse()
                .slice(0, 3)
                .map((p) => (
                  <li key={p.paperId} className="flex justify-between gap-3 py-1">
                    <span>{p.title}</span>
                    <span className="text-muted-foreground">
                      {p.score === null ? formatScore(null) : `${p.score} / ${p.maxMarks} (${formatPercent(p.percent)})`}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

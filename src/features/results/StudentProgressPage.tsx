import { FileText } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useStudentCourseResults } from './api'
import { ProgressChart } from './components/ProgressChart'
import { ResultsTable } from './components/ResultsTable'

/** One student's progress in one class: every paper, released or not, against the class average. */
export function StudentProgressPage() {
  const params = useParams()
  const results = useStudentCourseResults(Number(params.id), Number(params.studentId))

  if (results.isPending) return <PageLoader />
  if (results.isError) return <FormError error={results.error} />
  const r = results.data

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title={r.studentName}
        description={
          <>
            Progress in{' '}
            <Link to={`/classes/${r.courseId}`} className="hover:underline">
              {r.courseName}
            </Link>
          </>
        }
      />
      {r.papers.length === 0 ? (
        <EmptyState icon={FileText}>No papers for this student in this class yet.</EmptyState>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Score in % per paper</CardTitle>
            </CardHeader>
            <CardContent>
              <ProgressChart papers={r.papers} studentName={r.studentName} />
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <ResultsTable papers={r.papers} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

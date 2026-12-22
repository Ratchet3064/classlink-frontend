import { FileText } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { SectionLoader } from '@/components/PageLoader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDay } from '@/lib/format'
import { useCoursePapers } from '../api'
import { PaperFormDialog } from './PaperFormDialog'

/** A class's papers on the class's page. The owner and the class's teacher can add one. */
export function CoursePapersCard({ courseId, canChange }: { courseId: number; canChange: boolean }) {
  const papers = useCoursePapers(courseId)
  const navigate = useNavigate()
  const [adding, setAdding] = useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Papers</CardTitle>
        {canChange && (
          <CardAction>
            <Button size="sm" variant="outline" onClick={() => setAdding(true)}>
              New paper
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {papers.isPending && <SectionLoader />}
        <FormError error={papers.error} />
        {papers.data?.length === 0 && <EmptyState icon={FileText} compact>No papers yet.</EmptyState>}
        <ul className="max-h-80 divide-y overflow-y-auto text-sm">
          {papers.data?.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <Link to={`/papers/${p.id}`} className="font-medium hover:underline">
                {p.title}
              </Link>
              <span className="text-muted-foreground">{formatDay(p.heldOn)}</span>
              {p.released ? <Badge variant="secondary">Released</Badge> : <Badge variant="outline">Not released</Badge>}
              <span className="ml-auto text-muted-foreground">
                {p.sat > 0 ? `${p.sat} sat · average ${p.average} / ${p.maxMarks}` : 'No marks yet'}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
      {adding && (
        <PaperFormDialog
          courseId={courseId}
          onClose={() => setAdding(false)}
          onCreated={(paper) => navigate(`/papers/${paper.id}`)}
        />
      )}
    </Card>
  )
}

import { CircleCheck } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/EmptyState'
import { FormError } from '@/components/FormError'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/api'
import { formatDateTime } from '@/lib/format'
import type { AtRiskStudent } from '@/types/api'
import { aiOffReason } from './aiStatus'
import { useAiStatus, useAtRisk, useExplainRisk } from './api'
import { AiBadge } from './components/AiBadge'
import { AiError } from './components/AiError'
import { AiStatusNote } from './components/AiStatusNote'

/**
 * A1: students the rules flag as at risk of falling behind, with the reasons. The AI can put one
 * student's reasons into words for the staff; students and parents never see this page.
 */
export function AtRiskPage() {
  const me = useCurrentUser()
  const students = useAtRisk()

  if (students.isPending) return <PageLoader />
  if (students.isError) return <FormError error={students.error} />

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="At-risk students"
        description={
          me.role === 'TEACHER'
            ? 'Students in your classes who may be falling behind'
            : 'Students who may be falling behind, so someone can talk to them early'
        }
      />
      <Card size="sm">
        <CardContent className="text-sm text-muted-foreground">
          Points: attendance in the last 4 weeks below 50 % (3) or below 75 % (2)
          {me.role !== 'TEACHER' && ', overdue fees (1 or 2)'}, latest paper below 40 % (2), latest paper 15
          points or more below the earlier average (1). A student is listed from 3 points.
        </CardContent>
      </Card>
      <AiStatusNote />
      {students.data.length === 0 && <EmptyState icon={CircleCheck}>Nobody is at risk right now.</EmptyState>}
      {students.data.map((s) => (
        <StudentCard key={s.studentId} student={s} canOpenStudent={me.role !== 'TEACHER'} />
      ))}
    </div>
  )
}

function StudentCard({ student: s, canOpenStudent }: { student: AtRiskStudent; canOpenStudent: boolean }) {
  const ai = useAiStatus()
  const explain = useExplainRisk()
  const aiOff = aiOffReason(ai.data)

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          {canOpenStudent ? (
            <Link to={`/students/${s.studentId}`} className="hover:underline">
              {s.fullName}
            </Link>
          ) : (
            s.fullName
          )}
          <Badge variant={s.score >= 5 ? 'bad' : 'warn'}>{s.score} points</Badge>
        </CardTitle>
        <CardDescription>
          <span className="font-mono">{s.studentCode}</span> · Grade {s.grade} · {s.courses.join(', ')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="list-disc space-y-0.5 pl-5">
          {s.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
        {s.explanation && (
          <div className="space-y-1 rounded-lg bg-muted p-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <AiBadge label="AI explanation" />
              {formatDateTime(s.explanation.createdAt)} · only for staff, never sent to the student or parent
            </div>
            <p className="whitespace-pre-line">{s.explanation.content}</p>
          </div>
        )}
        <AiError error={explain.error} />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={aiOff !== null || explain.isPending}
          title={aiOff ?? undefined}
          onClick={() => explain.mutate(s.studentId)}
        >
          {explain.isPending ? 'Writing…' : s.explanation ? 'Explain again' : 'Explain with AI'}
        </Button>
      </CardContent>
    </Card>
  )
}

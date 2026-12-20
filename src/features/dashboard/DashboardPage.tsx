import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth/api'
import { ROLE_LABELS } from '@/types/api'

/** Placeholder: each role gets its real dashboard in later milestones. */
export function DashboardPage() {
  const me = useCurrentUser()

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Welcome, {me.fullName}</h1>
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>{me.institute.name}</CardTitle>
          <CardDescription>
            You are logged in as <span className="font-medium text-foreground">{ROLE_LABELS[me.role]}</span> ({me.email}).
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Classes, students, fees and attendance will appear here soon.
        </CardContent>
      </Card>
    </div>
  )
}

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ApiError } from '@/lib/api'
import { getTenantSlug } from '@/lib/tenant'
import { useHealth } from './api'

type State = 'loading' | 'up' | 'down'

/** Temporary home page for feat/setup: proves frontend -> /api -> backend -> MySQL works. */
export function HealthPage() {
  const { data, isPending, error } = useHealth()
  const tenant = getTenantSlug()

  let api: State = 'loading'
  let database: State = 'loading'
  if (data) {
    api = 'up'
    database = data.database === 'UP' ? 'up' : 'down'
  } else if (error) {
    // 503 = the backend answered but its database is down. Anything else = backend unreachable.
    api = error instanceof ApiError && error.status === 503 ? 'up' : 'down'
    database = 'down'
  } else if (!isPending) {
    api = 'down'
    database = 'down'
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">ClassLink</CardTitle>
          <CardDescription>
            {tenant ? (
              <>Institute: <span className="font-medium text-foreground">{tenant}</span></>
            ) : (
              'Platform site'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <StatusRow label="API" state={api} />
          <StatusRow label="Database" state={database} />
        </CardContent>
      </Card>
    </main>
  )
}

function StatusRow({ label, state }: { label: string; state: State }) {
  return (
    <div className="flex items-center justify-between">
      <span>{label}</span>
      {state === 'loading' && <Badge variant="secondary">Checking…</Badge>}
      {state === 'up' && <Badge variant="good">Up</Badge>}
      {state === 'down' && <Badge variant="bad">Down</Badge>}
    </div>
  )
}

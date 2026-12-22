import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { FormField } from '@/components/FormField'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useInstitute, useLogin, useMe } from './api'

export function LoginPage() {
  const institute = useInstitute()
  const me = useMe()
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation()
  const [loginName, setLoginName] = useState('')
  const [password, setPassword] = useState('')

  // Go back to the page that sent us here (RequireAuth puts it in state.from), else the dashboard.
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  if (me.data) return <Navigate to={from} replace />

  function logIn(name: string, secret: string) {
    login.mutate({ login: name, password: secret }, { onSuccess: () => navigate(from, { replace: true }) })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    logIn(loginName, password)
  }

  const demo = institute.data?.demo ? institute.data : null

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-muted p-4">
      {demo && (
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Demo logins</CardTitle>
            <CardDescription>
              Try ClassLink as each person. The demo data is reset every night, so change anything you like.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            {demo.demoLogins.map((d) => (
              <Button
                key={d.login}
                variant="outline"
                disabled={login.isPending}
                onClick={() => {
                  setLoginName(d.login)
                  setPassword(demo.demoPassword ?? '')
                  logIn(d.login, demo.demoPassword ?? '')
                }}
              >
                {d.label}
              </Button>
            ))}
          </CardContent>
        </Card>
      )}
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">{institute.data?.name}</CardTitle>
          <CardDescription>Log in to ClassLink</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              id="login"
              label="Email or student code"
              autoComplete="username"
              autoCapitalize="none"
              required
              value={loginName}
              onChange={(e) => setLoginName(e.target.value)}
              hint={`Students use the code on their card, e.g. ${institute.data?.studentCodePrefix ?? 'RC'}-00042`}
            />
            <FormField
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {login.error && (
              <Alert variant="destructive">
                <AlertDescription>{login.error.message}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full" disabled={login.isPending}>
              {login.isPending ? 'Logging in…' : 'Log in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}

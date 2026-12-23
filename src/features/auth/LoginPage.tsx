import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { BrandBackdrop } from '@/components/BrandBackdrop'
import { FormField } from '@/components/FormField'
import { Logo } from '@/components/Logo'
import { PasswordField } from '@/components/PasswordField'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useInstitute, useLogin, useMe } from './api'

export function LoginPage() {
  const institute = useInstitute()
  const me = useMe()
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation()
  const [loginName, setLoginName] = useState('')
  const [password, setPassword] = useState('')
  const [forgot, setForgot] = useState(false)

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

  const name = institute.data?.name ?? ''
  const prefix = institute.data?.studentCodePrefix
  const card = 'w-full max-w-sm shadow-sm dark:shadow-none'
  const fadeIn = 'animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none'

  return (
    <BrandBackdrop>
      <div className={cn('flex flex-1 flex-col items-center justify-center gap-4 px-4 pb-12', fadeIn)}>
        {demo && (
          <Card className={card}>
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
        <Card className={card}>
          <CardHeader className="gap-3">
            <div
              aria-hidden
              className="flex size-10 items-center justify-center rounded-lg bg-primary text-lg font-semibold text-primary-foreground"
            >
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-semibold">{name}</h1>
              <p className="text-sm text-muted-foreground">Sign in to continue</p>
            </div>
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
                hint={
                  // The example uses this institute's own prefix (VA-00042 on Vertex); without one, no example.
                  prefix ? (
                    <>
                      Students use the code on their card, e.g. <span className="whitespace-nowrap">{prefix}-00042</span>
                    </>
                  ) : (
                    'Students use the code printed on their student card'
                  )
                }
              />
              <PasswordField
                id="password"
                label="Password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aside={
                  <button
                    type="button"
                    className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    aria-expanded={forgot}
                    aria-controls="forgot-note"
                    onClick={() => setForgot(!forgot)}
                  >
                    Forgot password?
                  </button>
                }
              />
              {forgot && (
                <p id="forgot-note" className="rounded-lg bg-muted px-3 py-2 text-sm">
                  Ask your institute office to reset your password.
                </p>
              )}
              {login.error && (
                <Alert variant="destructive">
                  <AlertDescription>{login.error.message}</AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full" disabled={login.isPending}>
                {login.isPending ? 'Logging in…' : 'Log in'}
              </Button>
            </form>
            <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              Powered by
              <span className="inline-flex items-center gap-1 font-medium text-foreground">
                <Logo variant="mark" className="text-sm" />
                ClassLink
              </span>
            </p>
          </CardContent>
        </Card>
      </div>
    </BrandBackdrop>
  )
}

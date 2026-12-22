import { useState, type FormEvent } from 'react'
import { FormField } from '@/components/FormField'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ApiError } from '@/lib/api'
import { useChangePassword, useCurrentUser } from './api'

export function ChangePasswordPage() {
  const demo = useCurrentUser().institute.demo
  const changePassword = useChangePassword()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [mismatch, setMismatch] = useState(false)

  const fieldErrors = changePassword.error instanceof ApiError ? changePassword.error.fieldErrors : {}

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (newPassword !== confirmPassword) {
      setMismatch(true)
      return
    }
    setMismatch(false)
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          setCurrentPassword('')
          setNewPassword('')
          setConfirmPassword('')
        },
      },
    )
  }

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Change password</CardTitle>
      </CardHeader>
      <CardContent>
        {demo && (
          <Alert className="mb-4">
            <AlertDescription>
              This is the demo institute: passwords can't be changed here, so every visitor can log in.
            </AlertDescription>
          </Alert>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <fieldset disabled={demo} className="space-y-4">
            <FormField
              id="currentPassword"
              label="Current password"
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              error={fieldErrors.currentPassword}
            />
            <FormField
              id="newPassword"
              label="New password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={fieldErrors.newPassword}
              hint="At least 8 characters"
            />
            <FormField
              id="confirmPassword"
              label="Repeat new password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={mismatch ? 'The passwords do not match' : undefined}
            />
            {changePassword.isSuccess && (
              <Alert>
                <AlertDescription>Your password has been changed.</AlertDescription>
              </Alert>
            )}
            {changePassword.error && Object.keys(fieldErrors).length === 0 && (
              <Alert variant="destructive">
                <AlertDescription>{changePassword.error.message}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" disabled={changePassword.isPending}>
              {changePassword.isPending ? 'Saving…' : 'Change password'}
            </Button>
          </fieldset>
        </form>
      </CardContent>
    </Card>
  )
}

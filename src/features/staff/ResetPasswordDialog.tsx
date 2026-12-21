import { useState, type FormEvent } from 'react'
import { FormError } from '@/components/FormError'
import { fieldErrorsOf } from '@/lib/api'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { UserAccount } from '@/types/api'
import { useResetPassword } from './api'

/** Set a new password for someone who forgot theirs. Open it by passing the user; close sets it to null. */
export function ResetPasswordDialog({ user, onClose }: { user: UserAccount | null; onClose: () => void }) {
  const reset = useResetPassword()
  const [password, setPassword] = useState('')

  function close() {
    setPassword('')
    reset.reset()
    onClose()
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (user) reset.mutate({ id: user.id, newPassword: password }, { onSuccess: close })
  }

  return (
    <Dialog open={user !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
            <DialogDescription>
              Choose a new password for {user?.fullName} and tell them. They can change it after logging in.
            </DialogDescription>
          </DialogHeader>
          <FormField
            id="newPassword"
            label="New password"
            type="text"
            autoComplete="off"
            required
            minLength={8}
            maxLength={72}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrorsOf(reset.error).newPassword}
            hint="At least 8 characters"
          />
          <FormError error={reset.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={reset.isPending}>
              Save password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

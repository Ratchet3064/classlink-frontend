import { useState, type FormEvent } from 'react'
import { FormError } from '@/components/FormError'
import { TableBox } from '@/components/TableBox'
import { fieldErrorsOf } from '@/lib/api'
import { FormField } from '@/components/FormField'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { SelectField } from '@/components/SelectField'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useCurrentUser } from '@/features/auth/api'
import { ROLE_LABELS, type UserAccount } from '@/types/api'
import { useCreateStaffMember, useSetUserActive, useStaff, type NewStaffMember } from './api'
import { ResetPasswordDialog } from './ResetPasswordDialog'

/** OWNER only: office staff and teacher accounts. */
export function StaffPage() {
  const me = useCurrentUser()
  const staff = useStaff()
  const setActive = useSetUserActive()
  const [adding, setAdding] = useState(false)
  const [resetting, setResetting] = useState<UserAccount | null>(null)

  if (staff.isPending) return <PageLoader />
  if (staff.isError) return <FormError error={staff.error} />

  return (
    <div>
      <PageHeader
        title="Staff and teachers"
        description="People who log in to run the institute."
        actions={<Button onClick={() => setAdding(true)}>Add staff or teacher</Button>}
      />
      <FormError error={setActive.error} />
      <TableBox>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="hidden md:table-cell">Email</TableHead>
              <TableHead className="hidden md:table-cell">Phone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {staff.data.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.fullName}</TableCell>
                <TableCell>{ROLE_LABELS[user.role]}</TableCell>
                <TableCell className="hidden md:table-cell">{user.email}</TableCell>
                <TableCell className="hidden md:table-cell">{user.phone}</TableCell>
                <TableCell>
                  <Badge variant={user.active ? 'secondary' : 'outline'}>{user.active ? 'Active' : 'Deactivated'}</Badge>
                </TableCell>
                <TableCell className="space-x-2 text-right">
                  {user.role !== 'OWNER' && user.id !== me.id && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => setResetting(user)}>
                        Reset password
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={setActive.isPending}
                        onClick={() => setActive.mutate({ id: user.id, active: !user.active })}
                      >
                        {user.active ? 'Deactivate' : 'Activate'}
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableBox>
      <AddStaffDialog open={adding} onClose={() => setAdding(false)} />
      <ResetPasswordDialog user={resetting} onClose={() => setResetting(null)} />
    </div>
  )
}

const EMPTY: NewStaffMember = { fullName: '', email: '', phone: '', role: 'TEACHER', password: '' }

function AddStaffDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateStaffMember()
  const [form, setForm] = useState<NewStaffMember>(EMPTY)
  const errors = fieldErrorsOf(create.error)

  function close() {
    setForm(EMPTY)
    create.reset()
    onClose()
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    create.mutate(form, { onSuccess: close })
  }

  const set = (field: keyof NewStaffMember) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && close()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Add staff or teacher</DialogTitle>
          </DialogHeader>
          <SelectField id="role" label="Role" value={form.role} onChange={set('role')} error={errors.role}>
            <option value="TEACHER">Teacher</option>
            <option value="STAFF">Office staff</option>
          </SelectField>
          <FormField id="fullName" label="Full name" required maxLength={120} value={form.fullName} onChange={set('fullName')} error={errors.fullName} />
          <FormField id="email" label="Email" type="email" required value={form.email} onChange={set('email')} error={errors.email} hint="They log in with this email" />
          <FormField id="phone" label="Phone" type="tel" maxLength={30} value={form.phone} onChange={set('phone')} error={errors.phone} />
          <FormField
            id="password"
            label="First password"
            type="text"
            autoComplete="off"
            required
            minLength={8}
            maxLength={72}
            value={form.password}
            onChange={set('password')}
            error={errors.password}
            hint="Tell them this password; they can change it after logging in"
          />
          <FormError error={create.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              Add
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

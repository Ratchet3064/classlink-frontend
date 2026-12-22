import { useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { FormError } from '@/components/FormError'
import { fieldErrorsOf } from '@/lib/api'
import { FormField } from '@/components/FormField'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { NativeSelect } from '@/components/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StudentAttendanceCard } from '@/features/attendance/components/StudentAttendanceCard'
import { useCourses } from '@/features/courses/api'
import { StudentFeesCard } from '@/features/fees/components/StudentFeesCard'
import { StudentResultsCard } from '@/features/results/components/StudentResultsCard'
import { ResetPasswordDialog } from '@/features/staff/ResetPasswordDialog'
import { useSetUserActive } from '@/features/staff/api'
import { formatDate } from '@/lib/format'
import type { StudentDetail, UserAccount } from '@/types/api'
import {
  useCreateStudentLogin,
  useEnroll,
  useLeaveClass,
  useSetParent,
  useSetStudentActive,
  useStudent,
  useUpdateStudent,
} from './api'
import { ParentPicker } from './components/ParentPicker'
import { emptyParentForm, toParentInput, type ParentForm } from './components/parentForm'
import { StudentDetailsFields } from './components/StudentDetailsFields'
import { detailsFrom, toDetailsInput } from './components/studentDetailsForm'

/** Everything about one student: details, classes, parent and login (OWNER and STAFF). */
export function StudentDetailPage() {
  const id = Number(useParams().id)
  const location = useLocation()
  const student = useStudent(id)
  const setActive = useSetStudentActive()
  const [editing, setEditing] = useState(false)
  const [resetting, setResetting] = useState<UserAccount | null>(null)
  const justRegistered = (location.state as { justRegistered?: boolean } | null)?.justRegistered

  if (student.isPending) return <PageLoader />
  if (student.isError) return <FormError error={student.error} />
  const s = student.data

  return (
    <div className="space-y-4">
      <PageHeader
        title={
          <>
            {s.fullName} {!s.active && <Badge variant="outline">Inactive</Badge>}
          </>
        }
        description={
          <>
            <span className="font-mono">{s.studentCode}</span> · Grade {s.grade}
            {s.examYear && ` · ${s.examYear} exam`}
            {s.school && ` · ${s.school}`}
            {s.phone && ` · ${s.phone}`}
          </>
        }
        actions={
          <>
            <Link to={`/students/${s.id}/card`} className={buttonVariants()}>
              Print card
            </Link>
            <Button variant="outline" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button
              variant="outline"
              disabled={setActive.isPending}
              onClick={() => setActive.mutate({ id: s.id, body: { active: !s.active } })}
            >
              {s.active ? 'Mark inactive' : 'Mark active'}
            </Button>
          </>
        }
      />
      {justRegistered && (
        <Alert>
          <AlertDescription>
            Registered. The student code is <span className="font-mono font-semibold">{s.studentCode}</span>.
          </AlertDescription>
        </Alert>
      )}
      <FormError error={setActive.error} />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <ClassesCard student={s} />
          <StudentFeesCard studentId={s.id} />
          <StudentResultsCard studentId={s.id} />
        </div>
        <div className="space-y-4">
          <ParentCard student={s} onResetPassword={setResetting} />
          <LoginCard student={s} onResetPassword={setResetting} />
          <StudentAttendanceCard studentId={s.id} />
        </div>
      </div>

      {editing && <EditDetailsDialog student={s} onClose={() => setEditing(false)} />}
      <ResetPasswordDialog user={resetting} onClose={() => setResetting(null)} />
    </div>
  )
}

function ClassesCard({ student }: { student: StudentDetail }) {
  const courses = useCourses()
  const enroll = useEnroll(student.id)
  const leave = useLeaveClass(student.id)
  const [courseId, setCourseId] = useState('')

  const activeCourseIds = new Set(student.enrollments.filter((e) => e.status === 'ACTIVE').map((e) => e.courseId))
  const available = courses.data?.filter((c) => c.active && !activeCourseIds.has(c.id)) ?? []

  function handleEnroll(event: FormEvent) {
    event.preventDefault()
    enroll.mutate(Number(courseId), { onSuccess: () => setCourseId('') })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Classes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {student.enrollments.length === 0 ? (
          <p className="text-sm text-muted-foreground">Not in any class yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Class</TableHead>
                <TableHead>Since</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {student.enrollments.map((e) => (
                <TableRow key={e.id} className={e.status === 'LEFT' ? 'text-muted-foreground' : undefined}>
                  <TableCell>
                    <Link to={`/classes/${e.courseId}`} className="hover:underline">
                      {e.courseName}
                    </Link>
                    {e.status === 'LEFT' && e.leftOn && <div className="text-xs">Left on {formatDate(e.leftOn)}</div>}
                  </TableCell>
                  <TableCell>{formatDate(e.enrolledOn)}</TableCell>
                  <TableCell className="text-right">
                    {e.status === 'ACTIVE' && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={leave.isPending}
                        onClick={() => confirm(`Mark ${student.fullName} as left ${e.courseName}?`) && leave.mutate(e.id)}
                      >
                        Left class
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        <form onSubmit={handleEnroll} className="flex flex-wrap gap-2">
          <NativeSelect
            aria-label="Class to join"
            required
            className="min-w-56 flex-1"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
          >
            <option value="" disabled>
              Choose a class…
            </option>
            {available.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} (Grade {c.grade})
              </option>
            ))}
          </NativeSelect>
          <Button type="submit" disabled={enroll.isPending || !courseId}>
            Enrol
          </Button>
        </form>
        <FormError error={enroll.error ?? leave.error} />
      </CardContent>
    </Card>
  )
}

function ParentCard({ student, onResetPassword }: { student: StudentDetail; onResetPassword: (u: UserAccount) => void }) {
  const [changing, setChanging] = useState(false)
  const parent = student.parent

  return (
    <Card>
      <CardHeader>
        <CardTitle>Parent</CardTitle>
        <CardAction>
          <Button size="sm" variant="outline" onClick={() => setChanging(true)}>
            {parent ? 'Change' : 'Add parent'}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm">
        {parent ? (
          <AccountSummary account={parent} onResetPassword={onResetPassword} />
        ) : (
          <p className="text-muted-foreground">No parent account linked.</p>
        )}
      </CardContent>
      {changing && <ChangeParentDialog student={student} onClose={() => setChanging(false)} />}
    </Card>
  )
}

function LoginCard({ student, onResetPassword }: { student: StudentDetail; onResetPassword: (u: UserAccount) => void }) {
  const createLogin = useCreateStudentLogin()
  const [password, setPassword] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    createLogin.mutate({ id: student.id, body: { email: '', password } }, { onSuccess: () => setPassword('') })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student login</CardTitle>
      </CardHeader>
      <CardContent className="text-sm">
        {student.login ? (
          <>
            <p className="mb-2">
              Logs in with <span className="font-mono font-semibold">{student.studentCode}</span>
              {student.login.email && ` or ${student.login.email}`}.
            </p>
            <AccountSummary account={student.login} onResetPassword={onResetPassword} hideContact />
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="text-muted-foreground">No login yet. Give the student a first password to create one.</p>
            <FormField
              id="newLoginPassword"
              label="First password"
              type="text"
              autoComplete="off"
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrorsOf(createLogin.error).password}
            />
            <FormError error={createLogin.error} />
            <Button type="submit" size="sm" disabled={createLogin.isPending}>
              Create login
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

/** Name, contact, status, and the reset-password and activate/deactivate buttons of a login. */
function AccountSummary({
  account,
  onResetPassword,
  hideContact,
}: {
  account: UserAccount
  onResetPassword: (u: UserAccount) => void
  hideContact?: boolean
}) {
  const setActive = useSetUserActive()
  return (
    <div className="space-y-2">
      {!hideContact && (
        <div>
          <p className="font-medium">{account.fullName}</p>
          <p className="text-muted-foreground">
            {account.email} {account.phone && `· ${account.phone}`}
          </p>
        </div>
      )}
      {!account.active && <Badge variant="outline">Login deactivated</Badge>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => onResetPassword(account)}>
          Reset password
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={setActive.isPending}
          onClick={() => setActive.mutate({ id: account.id, active: !account.active })}
        >
          {account.active ? 'Deactivate login' : 'Activate login'}
        </Button>
      </div>
      <FormError error={setActive.error} />
    </div>
  )
}

function EditDetailsDialog({ student, onClose }: { student: StudentDetail; onClose: () => void }) {
  const update = useUpdateStudent()
  const [details, setDetails] = useState(() => detailsFrom(student))

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    update.mutate({ id: student.id, body: toDetailsInput(details) }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Edit {student.fullName}</DialogTitle>
          </DialogHeader>
          <StudentDetailsFields value={details} onChange={setDetails} errors={fieldErrorsOf(update.error)} />
          <FormError error={update.error} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={update.isPending}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ChangeParentDialog({ student, onClose }: { student: StudentDetail; onClose: () => void }) {
  const setParent = useSetParent()
  const [parent, setParentForm] = useState<ParentForm>(() => emptyParentForm('existing'))

  function save(form: ParentForm) {
    setParent.mutate({ id: student.id, body: toParentInput(form) }, { onSuccess: onClose })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    save(parent)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Parent of {student.fullName}</DialogTitle>
          </DialogHeader>
          <ParentPicker value={parent} onChange={setParentForm} errors={fieldErrorsOf(setParent.error)} />
          <FormError error={setParent.error} />
          <DialogFooter>
            {student.parent && (
              <Button type="button" variant="outline" className="sm:mr-auto" onClick={() => save(emptyParentForm())}>
                Remove parent link
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={setParent.isPending || (parent.mode === 'existing' && !parent.existing)}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

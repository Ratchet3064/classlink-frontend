import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { FormError } from '@/components/FormError'
import { fieldErrorsOf } from '@/lib/api'
import { FormField } from '@/components/FormField'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useRegisterStudent } from './api'
import { ParentPicker } from './components/ParentPicker'
import { emptyParentForm, toParentInput, type ParentForm } from './components/parentForm'
import { StudentDetailsFields } from './components/StudentDetailsFields'
import { emptyDetails, toDetailsInput, type StudentDetailsForm } from './components/studentDetailsForm'

/** Register a student, with a parent and a student login if wanted, in one step. */
export function RegisterStudentPage() {
  const navigate = useNavigate()
  const register = useRegisterStudent()
  const [details, setDetails] = useState<StudentDetailsForm>(emptyDetails)
  const [parent, setParent] = useState<ParentForm>(() => emptyParentForm('new'))
  const [withLogin, setWithLogin] = useState(false)
  const [login, setLogin] = useState({ email: '', password: '' })
  const errors = fieldErrorsOf(register.error)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    register.mutate(
      {
        student: toDetailsInput(details),
        parent: parent.mode === 'none' ? null : toParentInput(parent),
        login: withLogin ? login : null,
      },
      { onSuccess: (student) => navigate(`/students/${student.id}`, { state: { justRegistered: true } }) },
    )
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Register student" description="The student code is given automatically." />
      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Student</CardTitle>
          </CardHeader>
          <CardContent>
            <StudentDetailsFields value={details} onChange={setDetails} errors={errors} errorPrefix="student." />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Parent</CardTitle>
          </CardHeader>
          <CardContent>
            <ParentPicker value={parent} onChange={setParent} errors={errors} errorPrefix="parent." />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Student login</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Label className="flex items-center gap-2 font-normal">
              <Checkbox checked={withLogin} onCheckedChange={(checked) => setWithLogin(checked === true)} />
              Create a login for the student (they log in with their student code)
            </Label>
            {withLogin && (
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="loginPassword"
                  label="First password"
                  type="text"
                  autoComplete="off"
                  required
                  minLength={8}
                  maxLength={72}
                  value={login.password}
                  onChange={(e) => setLogin({ ...login, password: e.target.value })}
                  error={errors['login.password']}
                  hint="At least 8 characters"
                />
                <FormField
                  id="loginEmail"
                  label="Student's email (optional)"
                  type="email"
                  value={login.email}
                  onChange={(e) => setLogin({ ...login, email: e.target.value })}
                  error={errors['login.email']}
                />
              </div>
            )}
          </CardContent>
        </Card>

        <FormError error={register.error} />
        <div className="flex gap-2">
          <Button type="submit" disabled={register.isPending}>
            {register.isPending ? 'Registering…' : 'Register student'}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}

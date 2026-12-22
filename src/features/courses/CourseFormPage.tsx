import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { FormError } from '@/components/FormError'
import { fieldErrorsOf } from '@/lib/api'
import { FormField } from '@/components/FormField'
import { PageHeader } from '@/components/PageHeader'
import { PageLoader } from '@/components/PageLoader'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useTeachers } from '@/features/staff/api'
import { toast } from '@/lib/toast'
import type { Course, ScheduleSlot } from '@/types/api'
import { useCourse, useHalls, useSaveCourse } from './api'
import { ScheduleEditor } from './components/ScheduleEditor'

/** /classes/new and /classes/:id/edit (OWNER and STAFF). */
export function CourseFormPage() {
  const { id } = useParams()
  if (!id) return <CourseForm />
  return <EditCourse id={Number(id)} />
}

function EditCourse({ id }: { id: number }) {
  const course = useCourse(id)
  if (course.isPending) return <PageLoader />
  if (course.isError) return <FormError error={course.error} />
  return <CourseForm course={course.data} />
}

const GRADES = Array.from({ length: 13 }, (_, i) => i + 1)

type FormState = {
  name: string
  subject: string
  grade: string
  teacherId: string
  hallId: string
  monthlyFee: string
  schedule: ScheduleSlot[]
}

function initialState(course?: Course): FormState {
  return {
    name: course?.name ?? '',
    subject: course?.subject ?? '',
    grade: String(course?.grade ?? 11),
    teacherId: course ? String(course.teacher.id) : '',
    hallId: course?.hall ? String(course.hall.id) : '',
    monthlyFee: course ? String(course.monthlyFee) : '',
    schedule: course?.schedule ?? [{ dayOfWeek: 'SATURDAY', startTime: '08:00', endTime: '10:00' }],
  }
}

function CourseForm({ course }: { course?: Course }) {
  const navigate = useNavigate()
  const teachers = useTeachers()
  const halls = useHalls()
  const save = useSaveCourse()
  const [form, setForm] = useState<FormState>(() => initialState(course))
  const errors = fieldErrorsOf(save.error)

  const set = (field: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const body = {
      name: form.name,
      subject: form.subject,
      grade: Number(form.grade),
      teacherId: Number(form.teacherId),
      hallId: form.hallId ? Number(form.hallId) : null,
      monthlyFee: Number(form.monthlyFee),
      schedule: form.schedule,
    }
    save.mutate(
      { id: course?.id, body },
      {
        onSuccess: (saved) => {
          toast.success('Class saved')
          navigate(`/classes/${saved.id}`)
        },
      },
    )
  }

  // A deactivated teacher is not in the list of active teachers, but must still show when editing.
  const teacherOptions = [...(teachers.data ?? [])]
  if (course && !teacherOptions.some((t) => t.id === course.teacher.id)) teacherOptions.push(course.teacher)

  return (
    <div className="max-w-xl">
      <PageHeader title={course ? `Edit ${course.name}` : 'New class'} />
      <Card>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              id="name"
              label="Class name"
              required
              maxLength={120}
              value={form.name}
              onChange={set('name')}
              error={errors.name}
              hint="e.g. 2027 A/L Combined Maths – Theory"
            />
            <FormField id="subject" label="Subject" required maxLength={80} value={form.subject} onChange={set('subject')} error={errors.subject} />
            <SelectField id="grade" label="Grade" value={form.grade} onChange={set('grade')} error={errors.grade}>
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </SelectField>
            <SelectField id="teacherId" label="Teacher" required value={form.teacherId} onChange={set('teacherId')} error={errors.teacherId}>
              <option value="" disabled>
                {teachers.isPending ? 'Loading…' : 'Choose a teacher'}
              </option>
              {teacherOptions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName}
                </option>
              ))}
            </SelectField>
            {teachers.data?.length === 0 && (
              <p className="text-sm text-muted-foreground">There are no teachers yet. The owner adds them on the Staff page.</p>
            )}
            <SelectField id="hallId" label="Hall" value={form.hallId} onChange={set('hallId')} error={errors.hallId}>
              <option value="">No fixed hall</option>
              {halls.data?.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </SelectField>
            <FormField
              id="monthlyFee"
              label="Monthly fee (LKR)"
              type="number"
              required
              min={0}
              step="0.01"
              value={form.monthlyFee}
              onChange={set('monthlyFee')}
              error={errors.monthlyFee}
            />
            <ScheduleEditor
              slots={form.schedule}
              onChange={(schedule) => setForm((f) => ({ ...f, schedule }))}
              error={errors.schedule}
            />
            <FormError error={save.error} />
            <div className="flex gap-2">
              <Button type="submit" disabled={save.isPending}>
                {course ? 'Save changes' : 'Create class'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

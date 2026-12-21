import { FormField } from '@/components/FormField'
import { SelectField } from '@/components/SelectField'
import type { StudentDetailsForm } from './studentDetailsForm'

/**
 * Name, grade, exam year, school and phone. `errors` are the backend's field errors;
 * `errorPrefix` is where these fields sit in the request (e.g. "student." when registering).
 */
export function StudentDetailsFields({
  value,
  onChange,
  errors,
  errorPrefix = '',
}: {
  value: StudentDetailsForm
  onChange: (value: StudentDetailsForm) => void
  errors: Record<string, string>
  errorPrefix?: string
}) {
  const set = (field: keyof StudentDetailsForm) => (e: { target: { value: string } }) =>
    onChange({ ...value, [field]: e.target.value })
  const error = (field: string) => errors[errorPrefix + field]

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormField id="fullName" label="Full name" required maxLength={120} value={value.fullName} onChange={set('fullName')} error={error('fullName')} />
      </div>
      <SelectField id="grade" label="Grade" value={value.grade} onChange={set('grade')} error={error('grade')}>
        {Array.from({ length: 13 }, (_, i) => i + 1).map((g) => (
          <option key={g} value={g}>
            Grade {g}
          </option>
        ))}
      </SelectField>
      <FormField
        id="examYear"
        label="Exam year"
        type="number"
        min={2000}
        max={2100}
        value={value.examYear}
        onChange={set('examYear')}
        error={error('examYear')}
        hint="Year of the O/L or A/L exam"
      />
      <FormField id="school" label="School" maxLength={120} value={value.school} onChange={set('school')} error={error('school')} />
      <FormField id="phone" label="Phone" type="tel" maxLength={30} value={value.phone} onChange={set('phone')} error={error('phone')} />
    </div>
  )
}

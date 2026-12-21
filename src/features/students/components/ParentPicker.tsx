import { useState } from 'react'
import { FormField } from '@/components/FormField'
import { SelectField } from '@/components/SelectField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useParentSearch } from '@/features/staff/api'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import type { ParentForm, ParentMode } from './parentForm'

/**
 * Choose the student's parent: none, an existing parent account (e.g. an older sibling's parent),
 * or a new parent account. `errorPrefix` is where the parent sits in the request.
 */
export function ParentPicker({
  value,
  onChange,
  errors,
  errorPrefix = '',
}: {
  value: ParentForm
  onChange: (value: ParentForm) => void
  errors: Record<string, string>
  errorPrefix?: string
}) {
  const [query, setQuery] = useState('')
  const search = useParentSearch(useDebouncedValue(query))
  const setNew = (field: keyof ParentForm['newParent']) => (e: { target: { value: string } }) =>
    onChange({ ...value, newParent: { ...value.newParent, [field]: e.target.value } })
  const error = (field: string) => errors[`${errorPrefix}newParent.${field}`]

  return (
    <div className="space-y-4">
      <SelectField
        id="parentMode"
        label="Parent"
        value={value.mode}
        onChange={(e) => onChange({ ...value, mode: e.target.value as ParentMode })}
      >
        <option value="none">No parent account</option>
        <option value="existing">Existing parent (e.g. a brother's or sister's)</option>
        <option value="new">New parent account</option>
      </SelectField>

      {value.mode === 'existing' &&
        (value.existing ? (
          <div className="flex items-center justify-between rounded-lg border p-3 text-sm">
            <div>
              <p className="font-medium">{value.existing.fullName}</p>
              <p className="text-muted-foreground">
                {value.existing.email} {value.existing.phone && `· ${value.existing.phone}`}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => onChange({ ...value, existing: null })}>
              Change
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Input
              aria-label="Search parents"
              placeholder="Search by name, email or phone"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {search.data?.length === 0 && <p className="text-sm text-muted-foreground">No parent found.</p>}
            <ul className="divide-y rounded-lg border empty:hidden">
              {search.data?.map((parent) => (
                <li key={parent.id}>
                  <button
                    type="button"
                    className="w-full p-2 text-left text-sm hover:bg-muted"
                    onClick={() => onChange({ ...value, existing: parent })}
                  >
                    <span className="font-medium">{parent.fullName}</span>{' '}
                    <span className="text-muted-foreground">
                      {parent.email} {parent.phone && `· ${parent.phone}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}

      {value.mode === 'new' && (
        <div className="grid gap-4 rounded-lg border p-3 sm:grid-cols-2">
          <FormField id="parentName" label="Parent's name" required maxLength={120} value={value.newParent.fullName} onChange={setNew('fullName')} error={error('fullName')} />
          <FormField id="parentPhone" label="Parent's phone" type="tel" maxLength={30} value={value.newParent.phone} onChange={setNew('phone')} error={error('phone')} />
          <FormField id="parentEmail" label="Parent's email" type="email" required value={value.newParent.email} onChange={setNew('email')} error={error('email')} hint="The parent logs in with this" />
          <FormField
            id="parentPassword"
            label="Parent's first password"
            type="text"
            autoComplete="off"
            required
            minLength={8}
            maxLength={72}
            value={value.newParent.password}
            onChange={setNew('password')}
            error={error('password')}
            hint="At least 8 characters"
          />
        </div>
      )}
    </div>
  )
}

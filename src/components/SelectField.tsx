import type { ComponentProps } from 'react'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'

type SelectFieldProps = ComponentProps<typeof NativeSelect> & {
  id: string
  label: string
  error?: string
}

/** Label + drop-down + error, like FormField. Uses the browser's own select (works well on phones). */
export function SelectField({ id, label, error, children, ...selectProps }: SelectFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} className="w-full" aria-invalid={error ? true : undefined} {...selectProps}>
        {children}
      </NativeSelect>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

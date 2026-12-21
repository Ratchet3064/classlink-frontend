import type { ComponentProps, ReactNode } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type FormFieldProps = ComponentProps<typeof Input> & {
  id: string
  label: string
  /** Error message from the backend (ApiError.fieldErrors) or from a client-side check. */
  error?: string
  /** Small help text under the input, shown when there is no error. */
  hint?: ReactNode
}

/** A label + input + error/hint, the building block of every form. */
export function FormField({ id, label, error, hint, ...inputProps }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} aria-invalid={error ? true : undefined} {...inputProps} />
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        hint && <p className="text-sm text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}

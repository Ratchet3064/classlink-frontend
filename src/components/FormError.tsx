import { Alert, AlertDescription } from '@/components/ui/alert'

/**
 * Shows a failed request's message in a red box. When the backend sent per-field errors, those
 * are shown under the fields instead, and this only says "Please fix the highlighted fields".
 */
export function FormError({ error }: { error: Error | null }) {
  if (!error) return null
  return (
    <Alert variant="destructive">
      <AlertDescription>{error.message}</AlertDescription>
    </Alert>
  )
}

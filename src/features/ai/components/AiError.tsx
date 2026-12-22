import { Info } from 'lucide-react'
import { FormError } from '@/components/FormError'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { aiErrorText, isAiNotice } from '../aiStatus'

/**
 * The error of an AI request. "No API key", "today's limit reached" and "too slow" are shown as a
 * calm note with a plain sentence; anything else (e.g. no marks yet) as a normal red error.
 */
export function AiError({ error }: { error: Error | null }) {
  if (!error) return null
  if (!isAiNotice(error)) return <FormError error={error} />
  return (
    <Alert>
      <Info />
      <AlertDescription>{aiErrorText(error)}</AlertDescription>
    </Alert>
  )
}

import { Alert, AlertDescription } from '@/components/ui/alert'
import { useAiStatus } from '../api'

/** Says why the AI buttons are disabled, or that the texts are only samples. Nothing when the AI works. */
export function AiStatusNote() {
  const status = useAiStatus()
  if (!status.data) return null
  if (!status.data.available) {
    return (
      <Alert>
        <AlertDescription>
          AI is not set up for this institute, so the AI buttons are off. Everything else works as usual.
        </AlertDescription>
      </Alert>
    )
  }
  if (status.data.sample) {
    return (
      <Alert>
        <AlertDescription>Sample mode: the texts are fixed samples, not written by the AI.</AlertDescription>
      </Alert>
    )
  }
  return null
}

import { Info } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useAiStatus } from '../api'

/**
 * Says why the AI buttons are off (no API key, or today's limit reached), or that the texts are only
 * samples. Nothing when the AI works.
 */
export function AiStatusNote() {
  const status = useAiStatus()
  if (!status.data) return null
  const { available, sample, usedToday, dailyLimit } = status.data
  let text: string | null = null
  if (!available) {
    text = 'AI is not set up for this institute, so the AI buttons are off. Everything else works as usual.'
  } else if (usedToday >= dailyLimit) {
    text = `Today's AI limit for this institute is reached (${usedToday} of ${dailyLimit} texts), so the AI buttons are off until tomorrow. Everything else works as usual.`
  } else if (sample) {
    text = 'Sample mode: the texts are fixed samples, not written by the AI.'
  }
  if (!text) return null
  return (
    <Alert>
      <Info />
      <AlertDescription>{text}</AlertDescription>
    </Alert>
  )
}

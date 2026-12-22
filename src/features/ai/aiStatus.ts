import { ApiError } from '@/lib/api'
import type { AiStatus } from '@/types/api'

/**
 * Why the AI buttons are off right now, or null when they can be used: no API key, or today's AI
 * limit for the institute is used up (it starts again at midnight).
 */
export function aiOffReason(status: AiStatus | undefined): string | null {
  if (!status) return 'Checking the AI…'
  if (!status.available) return 'AI is not set up for this institute'
  if (status.usedToday >= status.dailyLimit) {
    return `Today's AI limit is reached (${status.usedToday} of ${status.dailyLimit} texts). It starts again tomorrow.`
  }
  return null
}

/**
 * The AI could not help right now (no key, today's limit, or it took too long): not the user's
 * mistake, so it is shown as a plain note, not a red error.
 */
export function isAiNotice(error: unknown): error is ApiError {
  return error instanceof ApiError && [429, 502, 503, 504].includes(error.status)
}

/** A friendly sentence for an AI request that failed. */
export function aiErrorText(error: Error): string {
  if (!(error instanceof ApiError)) return error.message
  switch (error.status) {
    case 429:
      return "Today's AI limit for this institute is reached, so no more AI texts can be written today. It starts again tomorrow; everything else works as usual."
    case 503:
      // The backend's own message ("AI is not set up", "The AI is not available right now…") when it sent one.
      return error.message.startsWith('Request failed')
        ? 'The AI is not available right now. Please try again later.'
        : error.message
    case 502:
    case 504:
      return 'The AI took too long to answer. Please try again in a minute.'
    default:
      return error.message
  }
}

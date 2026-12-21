import { useMutation, useQuery } from '@tanstack/react-query'
import { apiGet, apiPost } from '@/lib/api'
import type { InstitutePublic } from '@/types/api'

export type SignUpRequest = {
  instituteName: string
  slug: string
  studentCodePrefix: string
  ownerName: string
  ownerEmail: string
  ownerPassword: string
}

/** tenant/dto/SlugCheckResponse.java */
type SlugCheck = { available: boolean; message: string | null }

/** Same rule as SignUpRequest.SLUG_PATTERN on the backend. */
export const SLUG_PATTERN = /^[a-z0-9](?:-?[a-z0-9]){2,30}$/

/** Asks the backend whether a subdomain is free. Only runs for slugs that look valid. */
export function useSlugCheck(slug: string) {
  return useQuery({
    queryKey: ['slug-available', slug],
    queryFn: () => apiGet<SlugCheck>(`/platform/slug-available?slug=${encodeURIComponent(slug)}`),
    enabled: SLUG_PATTERN.test(slug),
    staleTime: 10_000,
  })
}

export function useSignUp() {
  return useMutation({
    mutationFn: (body: SignUpRequest) => apiPost<InstitutePublic>('/platform/institutes', body),
  })
}

/** Same rule as SignUpRequest.STUDENT_CODE_PREFIX_PATTERN: 2 to 4 capital letters. */
export const PREFIX_PATTERN = /^[A-Z]{2,4}$/

/** "Royal College Tuition" -> "RCT", "Sigma" -> "SI": a suggestion the user can change. */
export function suggestPrefix(name: string): string {
  const words = name.toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  if (words.length === 1) return words[0].slice(0, 2)
  return words.map((w) => w[0]).join('').slice(0, 4)
}

/** "Royal College Tuition" -> "royal-college-tuition" (a suggestion the user can change). */
export function suggestSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 31)
    .replace(/-+$/, '')
}

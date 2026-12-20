/**
 * The only place that talks to the backend.
 * - Relative URLs (/api/...): same origin in dev (Vite proxy) and prod (nginx), so no CORS.
 * - credentials: 'include' sends the auth cookie (from feat/auth-tenancy).
 * - Non-2xx responses become an ApiError that TanStack Query shows as an error.
 */

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`/api${path}`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  })

  // The body is JSON for both success and error responses (if there is a body at all).
  const body = await response.json().catch(() => null)

  if (!response.ok) {
    const message = body?.message ?? `Request failed (${response.status})`
    throw new ApiError(response.status, message)
  }
  return body as T
}

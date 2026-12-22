/**
 * The only place that talks to the backend.
 * - Relative URLs (/api/...): same origin in dev (Vite proxy) and prod (nginx), so no CORS.
 * - credentials: 'include' sends the httpOnly login cookie. JavaScript never sees the token.
 * - POST/PUT/DELETE send the CSRF token: the value of the XSRF-TOKEN cookie copied into the
 *   X-XSRF-TOKEN header. Other websites can't read our cookies, so they can't do this.
 * - Non-2xx responses become an ApiError (status, message and per-field messages).
 * - Bodies are JSON, except FormData (file uploads): the browser then sets the multipart header itself.
 */

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/** The per-field messages of a failed request, or {} (for FormField's error prop). */
export function fieldErrorsOf(error: Error | null): Record<string, string> {
  return error instanceof ApiError ? error.fieldErrors : {}
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

function readCookie(name: string): string | undefined {
  const entry = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : undefined
}

/** Returns the CSRF token, asking the backend to issue the cookie first if we don't have one yet. */
async function csrfToken(): Promise<string> {
  let token = readCookie('XSRF-TOKEN')
  if (!token) {
    await fetch('/api/auth/csrf', { credentials: 'include' })
    token = readCookie('XSRF-TOKEN')
  }
  return token ?? ''
}

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const isForm = body instanceof FormData
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-XSRF-TOKEN'] = await csrfToken()

  const response = await fetch(`/api${path}`, {
    method,
    credentials: 'include',
    headers,
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (response.status === 204) return undefined as T

  // Success and error responses both have a JSON body (if they have a body at all).
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(response.status, data?.message ?? `Request failed (${response.status})`, data?.fieldErrors)
  }
  return data as T
}

export const apiGet = <T>(path: string) => request<T>('GET', path)
export const apiPost = <T>(path: string, body?: unknown) => request<T>('POST', path, body)
export const apiPut = <T>(path: string, body?: unknown) => request<T>('PUT', path, body)
export const apiDelete = <T>(path: string) => request<T>('DELETE', path)
/** POST a file (and other form fields) as multipart/form-data. */
export const apiUpload = <T>(path: string, form: FormData) => request<T>('POST', path, form)

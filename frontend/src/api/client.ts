type FieldErrors = Record<string, string[]>

/** An API or network failure with a Hebrew message that is safe to show. Status 0 means no response. */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: FieldErrors

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || '/api'

const GENERIC_ERROR = 'אירעה שגיאה בשרת. יש לנסות שוב מאוחר יותר'
const NETWORK_ERROR = 'לא ניתן להתחבר לשרת. יש לבדוק את החיבור ולנסות שוב'

/** Used when the response has no message of its own, for example when a proxy rejected the request. */
const STATUS_ERRORS: Record<number, string> = {
  403: 'אין לך הרשאה לבצע פעולה זו',
  429: 'בוצעו יותר מדי ניסיונות. יש לנסות שוב בעוד דקה',
}

let onUnauthorized: () => void = () => {}

/** Lets the auth provider react when the session is missing or has expired. */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

export async function request<T>(path: string, { method = 'GET', body, signal }: RequestOptions = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError(0, NETWORK_ERROR)
  }

  if (!response.ok) {
    if (response.status === 401) onUnauthorized()
    throw await toApiError(response)
  }

  return (response.status === 204 ? undefined : await response.json()) as T
}

async function toApiError(response: Response): Promise<ApiError> {
  // The body is not JSON when the failure comes from a proxy and not from the API.
  const body = (await response.json().catch(() => null)) as { message?: string; errors?: FieldErrors | null } | null
  const message = body?.message ?? STATUS_ERRORS[response.status] ?? GENERIC_ERROR
  return new ApiError(response.status, message, body?.errors ?? {})
}

export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : GENERIC_ERROR
}

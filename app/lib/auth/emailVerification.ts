import { ApiError } from '../api/httpClient'

type ApiLike = { code?: number; message?: string }

export const EMAIL_NOT_VERIFIED_ERROR = 'EMAIL_NOT_VERIFIED'

export function isEmailNotVerified(payload: ApiLike | null | undefined): boolean {
  if (!payload) return false
  return payload.code === 6 || Boolean(payload.message?.includes('not verified'))
}

function toApiLike(value: unknown): ApiLike | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const { code, message } = value as Record<string, unknown>
  return {
    code: typeof code === 'number' ? code : undefined,
    message: typeof message === 'string' ? message : undefined,
  }
}

/**
 * Detects "email not verified" from every shape the backend/HTTP client can produce:
 * an ApiError (own fields or response envelope in `data`), or a plain Error whose
 * message embeds the code.
 */
export function isEmailNotVerifiedError(error: unknown): boolean {
  if (
    error instanceof ApiError &&
    (isEmailNotVerified(error) || isEmailNotVerified(toApiLike(error.data)))
  ) {
    return true
  }

  const message = error instanceof Error ? error.message : ''
  return (
    message === EMAIL_NOT_VERIFIED_ERROR ||
    message.includes('not verified') ||
    message.includes('"code":6') ||
    message.includes('code: 6')
  )
}

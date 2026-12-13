import type { JWT } from 'next-auth/jwt'

import { ApiError } from '../api/httpClient'
import refreshAccessToken from '../services/refreshTokenService'
import { isAccessTokenExpired } from './jwt'

/**
 * Backend error codes meaning the refresh token is no longer valid
 * (expired / revoked / reuse detected). The user must sign in again.
 */
const REFRESH_TOKEN_REJECTED_CODES = new Set([19, 36, 64])
const REFRESH_REJECTED_STATUSES = new Set([401, 404])

/**
 * Refresh tokens are rotated: the old one dies as soon as it is used once.
 * If concurrent requests each refreshed with the same token, the 2nd call would look
 * like token reuse and the backend would revoke the whole session.
 * So concurrent callers share one in-flight refresh per refresh token.
 */
const inFlightRefreshes = new Map<string, ReturnType<typeof refreshAccessToken>>()

function refreshOnce(refreshToken: string): ReturnType<typeof refreshAccessToken> {
  const existing = inFlightRefreshes.get(refreshToken)
  if (existing) return existing

  const promise = refreshAccessToken(refreshToken).finally(() => {
    inFlightRefreshes.delete(refreshToken)
  })
  inFlightRefreshes.set(refreshToken, promise)
  return promise
}

function isRefreshTokenRejected(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.statusCode !== undefined &&
    REFRESH_REJECTED_STATUSES.has(error.statusCode) &&
    error.code !== undefined &&
    REFRESH_TOKEN_REJECTED_CODES.has(error.code)
  )
}

/**
 * Returns the token with a valid access token, refreshing it when expired.
 * - Refresh succeeds: access/refresh tokens are replaced, `error` is cleared.
 * - Backend rejects the refresh token: `error = 'RefreshAccessTokenError'` (client signs out).
 * - Any other failure (e.g. network): keep the session and retry on the next request.
 */
export async function ensureFreshAccessToken(token: JWT): Promise<JWT> {
  const { accessToken, refreshToken } = token
  if (!accessToken || !refreshToken || !isAccessTokenExpired(accessToken)) {
    return token
  }

  try {
    const fresh = await refreshOnce(refreshToken)
    token.accessToken = fresh.accessToken
    token.refreshToken = fresh.refreshToken
    delete token.error
  } catch (error: unknown) {
    if (isRefreshTokenRejected(error)) {
      token.error = 'RefreshAccessTokenError'
    } else {
      delete token.error
    }
    console.error('Server-side token refresh failed', {
      code: error instanceof ApiError ? error.code : undefined,
      status: error instanceof ApiError ? error.statusCode : undefined,
    })
  }

  return token
}

import type { Session } from 'next-auth'
import { getSession, signOut } from 'next-auth/react'

import { isAccessTokenFresh } from '@/app/lib/auth/jwt'
import apiService, { ApiError } from './apiService'
import { ROUTE_PATH } from '../constant'

type TokenResolution =
  | { readonly status: 'token'; readonly accessToken: string }
  | { readonly status: 'anonymous' }
  | { readonly status: 'transient_expired' }
  | { readonly status: 'signed_out' }

let cachedAccessToken: string | null = null
let sessionPromise: Promise<Session | null> | null = null
let hasAuthenticatedSession = false
let signOutPromise: Promise<void> | null = null

async function getSharedSession(): Promise<Session | null> {
  if (!sessionPromise) {
    sessionPromise = getSession({ broadcast: false }).finally(() => {
      sessionPromise = null
    })
  }
  return sessionPromise
}

function clearCachedAccessToken(): void {
  cachedAccessToken = null
}

export function syncAuthenticatedSessionState(isAuthenticated: boolean): void {
  if (typeof window === 'undefined') {
    return
  }
  if (isAuthenticated) {
    hasAuthenticatedSession = true
    signOutPromise = null
    return
  }
  hasAuthenticatedSession = false
  clearCachedAccessToken()
}

async function resolveAccessToken(): Promise<TokenResolution> {
  if (typeof window === 'undefined') {
    return { status: 'anonymous' }
  }

  if (signOutPromise) {
    await signOutPromise
    return { status: 'signed_out' }
  }

  if (cachedAccessToken && isAccessTokenFresh(cachedAccessToken)) {
    return { status: 'token', accessToken: cachedAccessToken }
  }

  const session = await getSharedSession()

  if (session?.error === 'RefreshAccessTokenError') {
    console.error('Session error: RefreshAccessTokenError detected.')
    await signOutOnAuthFailure()
    return { status: 'signed_out' }
  }

  const accessToken = session?.user?.accessToken
  if (!accessToken) {
    clearCachedAccessToken()
    if (hasAuthenticatedSession) {
      console.warn('Session expired or missing for authenticated user.')
      await signOutOnAuthFailure()
      return { status: 'signed_out' }
    }
    console.warn('No session or access token found.')
    return { status: 'anonymous' }
  }

  hasAuthenticatedSession = true

  if (!isAccessTokenFresh(accessToken, 0)) {
    console.warn('Access token expired while refresh token has not failed permanently.')
    clearCachedAccessToken()
    return { status: 'transient_expired' }
  }

  if (isAccessTokenFresh(accessToken)) {
    cachedAccessToken = accessToken
    return { status: 'token', accessToken }
  }

  clearCachedAccessToken()
  return { status: 'token', accessToken }
}

export async function getValidAccessToken(): Promise<string | null> {
  const resolution = await resolveAccessToken()
  return resolution.status === 'token' ? resolution.accessToken : null
}

async function apiJwtService({
  baseUrl = process.env.NEXT_PUBLIC_API_URL,
  endpoint = '',
  method = 'GET',
  data = null,
  headers = {},
  queryParams = {},
  formData,
  next,
}: {
  baseUrl?: string
  endpoint?: string
  method?: string
  data?: any | null
  headers?: Record<string, string>
  queryParams?: Record<string, string>
  formData?: FormData
  next?: NextFetchRequestConfig
}): Promise<any> {
  const tokenResolution = await resolveAccessToken()
  if (tokenResolution.status === 'signed_out') {
    throw new ApiError('Session expired', { statusCode: 401 })
  }

  const computedHeaders: Record<string, string> = {
    ...headers,
  }
  if (tokenResolution.status === 'token') {
    computedHeaders['Authorization'] = `Bearer ${tokenResolution.accessToken}`
  }

  return apiService({
    baseUrl,
    endpoint,
    method,
    data,
    headers: computedHeaders,
    queryParams,
    formData,
    next,
  })
}

export async function signOutOnAuthFailure(): Promise<void> {
  if (typeof window === 'undefined') {
    return
  }

  clearCachedAccessToken()
  hasAuthenticatedSession = false

  if (!signOutPromise) {
    signOutPromise = signOut({
      redirect: true,
      callbackUrl: ROUTE_PATH.LOGIN,
    })
      .then(() => undefined)
      .catch((error: unknown) => {
        signOutPromise = null
        throw error
      })
  }

  await signOutPromise
}

export default apiJwtService

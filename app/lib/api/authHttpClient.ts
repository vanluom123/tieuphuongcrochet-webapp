import type { Session } from 'next-auth'
import { getSession, signOut } from 'next-auth/react'

import { isAccessTokenFresh } from '@/app/lib/auth/jwt'

import { ROUTE_PATH } from '../constants/routes'
import apiRequest, { type ApiRequestConfig } from './httpClient'

let cachedAccessToken: string | null = null
let sessionPromise: Promise<Session | null> | null = null

async function getSharedClientSession(): Promise<Session | null> {
  if (!sessionPromise) {
    sessionPromise = getSession().finally(() => {
      sessionPromise = null
    })
  }
  return sessionPromise
}

function clearCachedAccessToken(): void {
  cachedAccessToken = null
}

async function getServerAccessToken(): Promise<string | null> {
  try {
    const [{ getServerSession }, { options: authOptions }] = await Promise.all([
      import('next-auth'),
      import('@/app/api/auth/[...nextauth]/options'),
    ])
    const session = await getServerSession(authOptions)

    if (session?.error === 'RefreshAccessTokenError') {
      return null
    }

    const accessToken = session?.user?.accessToken
    if (!accessToken || !isAccessTokenFresh(accessToken)) {
      return null
    }

    return accessToken
  } catch {
    return null
  }
}

export async function getValidAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') {
    return getServerAccessToken()
  }

  if (cachedAccessToken && isAccessTokenFresh(cachedAccessToken)) {
    return cachedAccessToken
  }

  const session = await getSharedClientSession()

  if (session?.error === 'RefreshAccessTokenError') {
    console.error('Session error: RefreshAccessTokenError detected.')
    clearCachedAccessToken()
    await signOutOnAuthFailure()
    return null
  }

  const accessToken = session?.user?.accessToken
  if (!accessToken) {
    console.warn('No session or access token found.')
    clearCachedAccessToken()
    return null
  }

  if (!isAccessTokenFresh(accessToken)) {
    console.error('Access token expired after server-side refresh attempt.')
    clearCachedAccessToken()
    await signOutOnAuthFailure()
    return null
  }

  cachedAccessToken = accessToken
  return cachedAccessToken
}

export async function signOutOnAuthFailure(): Promise<void> {
  clearCachedAccessToken()
  await signOut({
    redirect: true,
    callbackUrl: ROUTE_PATH.LOGIN,
  })
}

export async function authApiRequest<TResponse = unknown>({
  baseUrl = process.env.NEXT_PUBLIC_API_URL,
  endpoint = '',
  method = 'GET',
  data = null,
  headers = {},
  queryParams = {},
  formData,
  next,
  timeoutMs,
  retry,
}: ApiRequestConfig): Promise<TResponse> {
  const accessToken = await getValidAccessToken()

  const computedHeaders: Record<string, string> = {
    ...headers,
  }
  if (accessToken) {
    computedHeaders['Authorization'] = `Bearer ${accessToken}`
  }

  return apiRequest<TResponse>({
    baseUrl,
    endpoint,
    method,
    data,
    headers: computedHeaders,
    queryParams,
    formData,
    next,
    timeoutMs,
    retry,
  })
}

export default authApiRequest

import type { Session } from 'next-auth'
import { getSession, signOut } from 'next-auth/react'

import { isAccessTokenFresh } from '@/app/lib/auth/jwt'

import { ROUTE_PATH } from '../constants/routes'
import apiRequest, { type ApiRequestConfig } from './httpClient'

type BeforeAuthSignOutHandler = () => void | Promise<void>

const INTERNAL_CALLBACK_PATH_RE = /^\/[^/\\]/
const BEFORE_SIGNOUT_TIMEOUT_MS = 1500
const beforeAuthSignOutHandlers = new Set<BeforeAuthSignOutHandler>()

let cachedAccessToken: string | null = null
let sessionPromise: Promise<Session | null> | null = null
let activeSignOutPromise: Promise<void> | null = null

export function isSafeInternalCallbackPath(path: string): boolean {
  return INTERNAL_CALLBACK_PATH_RE.test(path) && !path.startsWith(ROUTE_PATH.LOGIN)
}

export function registerBeforeAuthSignOut(handler: BeforeAuthSignOutHandler): () => void {
  beforeAuthSignOutHandlers.add(handler)
  return () => {
    beforeAuthSignOutHandlers.delete(handler)
  }
}

async function flushBeforeSignOutHandlers(): Promise<void> {
  if (beforeAuthSignOutHandlers.size === 0) return

  let timeoutId: ReturnType<typeof setTimeout> | undefined
  const timeoutPromise = new Promise<void>((resolve) => {
    timeoutId = setTimeout(resolve, BEFORE_SIGNOUT_TIMEOUT_MS)
  })

  try {
    await Promise.race([
      Promise.allSettled(
        Array.from(beforeAuthSignOutHandlers, (handler) => Promise.resolve().then(handler)),
      ),
      timeoutPromise,
    ])
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId)
    }
  }
}

function buildSignOutCallbackUrl(): string {
  if (typeof window === 'undefined') {
    return ROUTE_PATH.LOGIN
  }
  const currentPath = `${window.location.pathname}${window.location.search}`
  if (!isSafeInternalCallbackPath(currentPath)) {
    return ROUTE_PATH.LOGIN
  }
  return `${ROUTE_PATH.LOGIN}?callbackUrl=${encodeURIComponent(currentPath)}`
}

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
    const [{ getServerSession }, { readOnlySessionOptions }] = await Promise.all([
      import('next-auth'),
      import('@/app/api/auth/[...nextauth]/options'),
    ])
    const session = await getServerSession(readOnlySessionOptions)

    if (session?.error === 'RefreshAccessTokenError') {
      return null
    }

    const accessToken = session?.user?.accessToken
    if (!accessToken || !isAccessTokenFresh(accessToken, 0)) {
      return null
    }

    return accessToken
  } catch (error: unknown) {
    console.error('Unable to read server session', error)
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

  if (!isAccessTokenFresh(accessToken, 0)) {
    clearCachedAccessToken()
    return null
  }

  cachedAccessToken = accessToken
  return cachedAccessToken
}

export async function signOutOnAuthFailure(): Promise<void> {
  if (activeSignOutPromise) {
    return activeSignOutPromise
  }

  activeSignOutPromise = (async () => {
    clearCachedAccessToken()
    await flushBeforeSignOutHandlers()
    await signOut({
      redirect: true,
      callbackUrl: buildSignOutCallbackUrl(),
    })
  })().finally(() => {
    activeSignOutPromise = null
  })

  return activeSignOutPromise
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

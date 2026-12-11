'use client'

import { useEffect } from 'react'
import { SessionProvider, useSession } from 'next-auth/react'

import {
  getValidAccessToken,
  signOutOnAuthFailure,
  syncAuthenticatedSessionState,
} from '@/app/lib/service/apiJwtService'

import type { ReactElement, ReactNode } from 'react'

const MAX_TIMEOUT_MS = 2_147_483_647
const EXPIRY_CHECK_BUFFER_MS = 500

function SessionExpiryGuard(): null {
  const { data: session, status } = useSession()

  useEffect(() => {
    if (status === 'authenticated') {
      syncAuthenticatedSessionState(true)
      if (session?.error === 'RefreshAccessTokenError') {
        void signOutOnAuthFailure()
      }
      return
    }
    if (status === 'unauthenticated') {
      syncAuthenticatedSessionState(false)
    }
  }, [session?.error, status])

  useEffect(() => {
    if (status !== 'authenticated' || typeof session?.expires !== 'string') {
      return
    }

    const expiresAtMs = Date.parse(session.expires)
    if (Number.isNaN(expiresAtMs)) {
      return
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null

    const verifyIfExpired = (): void => {
      if (Date.now() >= expiresAtMs) {
        void getValidAccessToken()
      }
    }

    const scheduleExpiryCheck = (): void => {
      const remainingMs = expiresAtMs - Date.now() + EXPIRY_CHECK_BUFFER_MS
      if (remainingMs <= 0) {
        verifyIfExpired()
        return
      }
      timeoutId = setTimeout(scheduleExpiryCheck, Math.min(remainingMs, MAX_TIMEOUT_MS))
    }

    const handleVisibilityChange = (): void => {
      if (document.visibilityState === 'visible') {
        verifyIfExpired()
      }
    }

    scheduleExpiryCheck()
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId)
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [session?.expires, status])

  return null
}

export default function AuthProvider({ children }: { children: ReactNode }): ReactElement {
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <SessionExpiryGuard />
      {children}
    </SessionProvider>
  )
}

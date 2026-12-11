'use client'

import { useCallback, useMemo } from 'react'

import { useSession } from 'next-auth/react'

import { useAuthModalActions } from '@/app/context/AuthModalProvider'

import type { Session } from 'next-auth'
import type { AuthIntent } from '@/app/lib/auth/types'

export interface UseRequireAuthResult {
  requireAuth: (intent?: AuthIntent, callbackUrl?: string) => boolean
  session: Session | null
  status: 'authenticated' | 'loading' | 'unauthenticated'
}

export function useRequireAuth(): UseRequireAuthResult {
  const { data: session, status } = useSession()
  const { openAuth } = useAuthModalActions()
  const hasUser = Boolean(session?.user)

  const requireAuth = useCallback(
    (intent?: AuthIntent, callbackUrl?: string): boolean => {
      if (status === 'loading') {
        return false
      }
      if (status === 'authenticated' && hasUser) {
        return true
      }
      openAuth('login', { intent, callbackUrl })
      return false
    },
    [hasUser, openAuth, status],
  )

  return useMemo(() => ({ requireAuth, session, status }), [requireAuth, session, status])
}

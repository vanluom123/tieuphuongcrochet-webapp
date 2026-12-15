'use client'

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import dynamic from 'next/dynamic'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

import { getSession } from 'next-auth/react'

import { isSafeInternalCallbackPath } from '@/app/lib/api/authHttpClient'
import { parseAuthIntent, parseAuthView } from '@/app/lib/auth/types'
import { ROUTE_PATH, USER_ROLES } from '@/app/lib/constants'

import type { ReactNode } from 'react'
import type { AuthIntent, AuthView, OpenAuthOptions } from '@/app/lib/auth/types'

const AuthModal = dynamic(() => import('@/app/components/features/auth/AuthModal'), {
  ssr: false,
})

interface AuthModalStateContextValue {
  open: boolean
  view: AuthView
  callbackUrl?: string
  intent?: AuthIntent
  prefillEmail?: string
}

interface AuthModalActionsContextValue {
  openAuth: (view: AuthView, options?: OpenAuthOptions) => void
  closeAuth: () => void
  setAuthView: (view: AuthView, options?: OpenAuthOptions) => void
  handleLoginSuccess: () => Promise<void>
}

interface AuthModalContextValue extends AuthModalStateContextValue, AuthModalActionsContextValue {}

interface AuthModalProviderProps {
  children: ReactNode
}

const AuthModalStateContext = createContext<AuthModalStateContextValue | null>(null)
const AuthModalActionsContext = createContext<AuthModalActionsContextValue | null>(null)

export function AuthModalProvider({ children }: AuthModalProviderProps): ReactNode {
  return (
    <Suspense fallback={null}>
      <AuthModalUrlBridge>{children}</AuthModalUrlBridge>
    </Suspense>
  )
}

export function useAuthModalActions(): AuthModalActionsContextValue {
  const actions = useContext(AuthModalActionsContext)
  if (!actions) {
    throw new Error('useAuthModalActions must be used within AuthModalProvider')
  }
  return actions
}

export function useAuthModal(): AuthModalContextValue {
  const state = useContext(AuthModalStateContext)
  const actions = useContext(AuthModalActionsContext)
  const value = useMemo(
    () => (state && actions ? { ...state, ...actions } : null),
    [state, actions],
  )
  if (!value) {
    throw new Error('useAuthModal must be used within AuthModalProvider')
  }
  return value
}

function AuthModalUrlBridge({ children }: AuthModalProviderProps): ReactNode {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const parsedView = parseAuthView(searchParams.get('auth'))
  const open = Boolean(parsedView)
  const view: AuthView = parsedView ?? 'login'
  const callbackUrl = searchParams.get('callbackUrl') ?? undefined
  const intent = parseAuthIntent(searchParams.get('intent'))
  const prefillEmail = searchParams.get('email') ?? undefined

  const [hasOpened, setHasOpened] = useState(open)
  const pathnameRef = useRef(pathname)
  const searchParamsRef = useRef(searchParams.toString())

  useEffect(() => {
    pathnameRef.current = pathname
    searchParamsRef.current = searchParams.toString()
  }, [pathname, searchParams])

  const replaceAuthParams = useCallback(
    (nextView: AuthView | null, options?: OpenAuthOptions): void => {
      const currentSearch =
        typeof window !== 'undefined' ? window.location.search : searchParamsRef.current
      const currentPathname =
        typeof window !== 'undefined' ? window.location.pathname : pathnameRef.current
      const params = new URLSearchParams(currentSearch)

      if (nextView) {
        params.set('auth', nextView)
      } else {
        params.delete('auth')
        params.delete('callbackUrl')
        params.delete('intent')
        params.delete('email')
      }

      if (options?.callbackUrl !== undefined) {
        if (options.callbackUrl) {
          params.set('callbackUrl', options.callbackUrl)
        } else {
          params.delete('callbackUrl')
        }
      }

      if (options?.intent !== undefined) {
        if (options.intent) {
          params.set('intent', options.intent)
        } else {
          params.delete('intent')
        }
      }

      if (options?.email !== undefined) {
        if (options.email) {
          params.set('email', options.email)
        } else {
          params.delete('email')
        }
      } else if (nextView && nextView !== 'resend_verification') {
        params.delete('email')
      }

      const qs = params.toString()
      router.replace(qs ? `${currentPathname}?${qs}` : currentPathname, { scroll: false })
    },
    [router],
  )

  const openAuth = useCallback(
    (nextView: AuthView, options?: OpenAuthOptions): void => {
      setHasOpened(true)
      replaceAuthParams(nextView, options)
    },
    [replaceAuthParams],
  )

  const closeAuth = useCallback((): void => {
    replaceAuthParams(null)
  }, [replaceAuthParams])

  const setAuthView = useCallback(
    (nextView: AuthView, options?: OpenAuthOptions): void => {
      replaceAuthParams(nextView, options)
    },
    [replaceAuthParams],
  )

  const handleLoginSuccess = useCallback(async (): Promise<void> => {
    const currentSearch =
      typeof window !== 'undefined' ? window.location.search : searchParamsRef.current
    const rawCallback = new URLSearchParams(currentSearch).get('callbackUrl') ?? undefined
    const targetCallback =
      rawCallback && isSafeInternalCallbackPath(rawCallback) ? rawCallback : undefined

    if (targetCallback) {
      closeAuth()
      router.push(targetCallback)
      return
    }

    const session = await getSession()
    closeAuth()

    if (session?.user?.role === USER_ROLES.ADMIN) {
      router.push(ROUTE_PATH.DASHBOARD)
    }
  }, [closeAuth, router])

  const stateValue = useMemo<AuthModalStateContextValue>(
    () => ({
      open,
      view,
      callbackUrl,
      intent,
      prefillEmail,
    }),
    [open, view, callbackUrl, intent, prefillEmail],
  )

  const actionsValue = useMemo<AuthModalActionsContextValue>(
    () => ({
      openAuth,
      closeAuth,
      setAuthView,
      handleLoginSuccess,
    }),
    [openAuth, closeAuth, setAuthView, handleLoginSuccess],
  )

  return (
    <AuthModalActionsContext.Provider value={actionsValue}>
      <AuthModalStateContext.Provider value={stateValue}>
        {children}
        {hasOpened || open ? <AuthModal /> : null}
      </AuthModalStateContext.Provider>
    </AuthModalActionsContext.Provider>
  )
}

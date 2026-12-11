'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

import { Flex, Spin } from 'antd'
import { signIn } from 'next-auth/react'

import { ROUTE_PATH } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'

import styles from './OAuth2Redirect.module.scss'

const LOADING_VIEW = (
  <Flex align="center" justify="center" className={styles.container}>
    <Spin size="large" tip="Processing login..." />
  </Flex>
)

interface OAuth2RedirectHandlerProps {
  readonly token: string
}

const OAuth2RedirectHandler = ({ token }: OAuth2RedirectHandlerProps) => {
  const router = useRouter()
  const attemptedTokenRef = useRef<string | null>(null)
  const isMountedRef = useRef(false)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (!token || attemptedTokenRef.current === token) return
    attemptedTokenRef.current = token

    async function completeOAuthLogin(): Promise<void> {
      try {
        const result = await signIn('custom-oauth2', { token, redirect: false })
        if (!isMountedRef.current) return

        if (result?.error) {
          notification.error({
            message: 'Login failed',
            description: result.error,
          })
          router.replace(ROUTE_PATH.LOGIN)
          return
        }

        router.replace(ROUTE_PATH.HOME)
      } catch (error: unknown) {
        if (!isMountedRef.current) return
        notification.error({
          message: 'Login failed',
          description:
            error instanceof Error ? error.message : 'An error occurred during login processing',
        })
        router.replace(ROUTE_PATH.LOGIN)
      }
    }

    void completeOAuthLogin()
  }, [token, router])

  return LOADING_VIEW
}

export default OAuth2RedirectHandler

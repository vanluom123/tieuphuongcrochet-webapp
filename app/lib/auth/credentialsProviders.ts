import type { User } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

import { apiRequest } from '../api/httpClient'
import { API_ROUTES } from '../constants'
import {
  EMAIL_NOT_VERIFIED_ERROR,
  isEmailNotVerified,
  isEmailNotVerifiedError,
} from './emailVerification'

interface LoginResponse {
  success?: boolean
  code?: number
  message?: string
  data?: User & Record<string, unknown>
}

/** Email + password login against the backend. `rememberMe` is forwarded to the JWT callback. */
export const emailPasswordProvider = CredentialsProvider({
  id: 'credentials',
  name: 'credentials',
  credentials: {
    email: { label: 'Email:', type: 'email', placeholder: 'Enter your email' },
    password: { label: 'Password:', type: 'password', placeholder: 'Enter your password' },
    rememberMe: { label: 'Remember Me', type: 'text' },
  },
  async authorize(credentials) {
    if (!credentials?.email || !credentials?.password) {
      return null
    }

    const rememberMe = credentials.rememberMe === 'true'
    try {
      const res = await apiRequest<LoginResponse>({
        baseUrl: process.env.NEXT_PUBLIC_API_URL,
        endpoint: API_ROUTES.LOGIN,
        method: 'POST',
        data: { email: credentials.email, password: credentials.password, rememberMe },
      })

      if (res?.success === false) {
        if (isEmailNotVerified(res)) {
          throw new Error(EMAIL_NOT_VERIFIED_ERROR)
        }
        return null
      }
      return res?.data ? { ...res.data, rememberMe } : null
    } catch (error: unknown) {
      if (isEmailNotVerifiedError(error)) {
        throw new Error(EMAIL_NOT_VERIFIED_ERROR)
      }
      return null
    }
  },
})

/** Social/OAuth login: the backend already issued a token; exchange it for the user profile. */
export const customOAuth2Provider = CredentialsProvider({
  id: 'custom-oauth2',
  name: 'custom-oauth2',
  credentials: {
    token: { label: 'Token', type: 'text' },
  },
  async authorize(credentials) {
    if (!credentials?.token) {
      return null
    }

    try {
      const res = await apiRequest<{ data?: User }>({
        baseUrl: process.env.NEXT_PUBLIC_API_URL,
        endpoint: '/api/v1/auth/me',
        method: 'GET',
        headers: { Authorization: `Bearer ${credentials.token}` },
        retry: 0,
      })
      return res?.data ?? null
    } catch {
      return null
    }
  },
})

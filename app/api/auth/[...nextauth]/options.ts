import type { NextAuthOptions } from 'next-auth'
import { encode as encodeJwt } from 'next-auth/jwt'

import apiService from '@/app/lib/api/httpClient'
import { API_ROUTES, ROUTE_PATH } from '@/app/lib/constants'
import { customOAuth2Provider, emailPasswordProvider } from '@/app/lib/auth/credentialsProviders'
import { ensureFreshAccessToken } from '@/app/lib/auth/refreshSession'

const SESSION_MAX_AGE_DEFAULT = 2592000 // 30 days (seconds)
const SESSION_MAX_AGE_REMEMBER_ME = 7776000 // 90 days (seconds)

function nowInSeconds(): number {
  return Math.floor(Date.now() / 1000)
}

export const options: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: ROUTE_PATH.LOGIN,
    error: ROUTE_PATH.ERROR,
  },
  session: {
    maxAge: SESSION_MAX_AGE_REMEMBER_ME,
  },
  jwt: {
    async encode(params) {
      // NextAuth resets exp on every encode; preserve the deadline chosen at sign-in.
      const sessionExpiresAt = params.token?.sessionExpiresAt
      const maxAge =
        typeof sessionExpiresAt === 'number'
          ? Math.max(0, sessionExpiresAt - nowInSeconds())
          : params.maxAge
      return encodeJwt({ ...params, maxAge })
    },
  },
  events: {
    // Revoke the refresh token on the backend when the user signs out.
    async signOut({ token }) {
      if (!token.refreshToken) {
        return
      }
      try {
        await apiService({
          baseUrl: process.env.NEXT_PUBLIC_API_URL,
          endpoint: API_ROUTES.LOGOUT,
          method: 'POST',
          data: { refreshToken: token.refreshToken },
          headers: token.accessToken ? { Authorization: `Bearer ${token.accessToken}` } : {},
          retry: 0,
        })
      } catch (error: unknown) {
        console.error('Server-side logout failed:', error)
      }
    },
  },
  providers: [emailPasswordProvider, customOAuth2Provider],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        // First call after sign-in: copy the user into the token and fix the session deadline.
        const rememberMe = 'rememberMe' in user && user.rememberMe === true
        const sessionMaxAge = rememberMe ? SESSION_MAX_AGE_REMEMBER_ME : SESSION_MAX_AGE_DEFAULT
        token = {
          ...token,
          ...user,
          picture: user.imageUrl,
          rememberMe,
          sessionExpiresAt: nowInSeconds() + sessionMaxAge,
        }
      }

      if (trigger === 'update') {
        // Client-side `update()` pushes profile changes into the token.
        if (session?.role) {
          token.role = session.role
        }
        if (session?.imageUrl) {
          token.picture = session.imageUrl
          token.imageUrl = session.imageUrl
        }
      }

      return ensureFreshAccessToken(token)
    },
    async session({ session, token }) {
      if (token.error) {
        session.error = token.error
      }
      if (session.user) {
        session.user.accessToken = token.accessToken
        session.user.name = token.name
        session.user.email = token.email
        session.user.imageUrl = token.picture
        session.user.role = token.role
        session.user.id = token.userId
      }
      if (typeof token.sessionExpiresAt === 'number') {
        session.expires = new Date(token.sessionExpiresAt * 1000).toISOString()
      }
      return session
    },
  },
}

// Only the NextAuth route can send the rotated session cookie to the browser.
// Every other server-side reader (e.g. getServerSession) uses this variant, which never refreshes.
export const readOnlySessionOptions: NextAuthOptions = {
  ...options,
  callbacks: {
    ...options.callbacks,
    async jwt({ token }) {
      return token
    },
  },
}

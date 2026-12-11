import CredentialsProvider from 'next-auth/providers/credentials'
import { API_ROUTES, ROUTE_PATH } from '@/app/lib/constant'
import { NextAuthOptions } from 'next-auth'
import { encode as encodeJwt, JWT } from 'next-auth/jwt'
import apiService, { ApiError } from '../../../lib/service/apiService'
import refreshAccessToken from '@/app/lib/service/refreshTokenService'
import { isAccessTokenExpired } from '@/app/lib/auth/jwt'
import { isEmailNotVerified } from '@/app/lib/auth/emailVerification'

const SESSION_MAX_AGE_DEFAULT = 86400 // 1 day (seconds)
const SESSION_MAX_AGE_REMEMBER_ME = 2592000 // 30 days (seconds)
const REFRESH_RESULT_CACHE_TTL_MS = 30_000
const MAX_REFRESH_CACHE_ENTRIES = 500
const REFRESH_TOKEN_REJECTED_CODES = new Set<number>([19, 36, 64])
const REFRESH_REJECTED_STATUSES = new Set<number>([400, 401, 404])

interface RefreshedTokens {
  readonly accessToken: string
  readonly refreshToken?: string
}

interface CachedRefreshEntry extends RefreshedTokens {
  readonly expiresAt: number
}

const inFlightRefreshMap = new Map<string, Promise<RefreshedTokens | null>>()
const recentRefreshCache = new Map<string, CachedRefreshEntry>()

function getCachedRefreshResult(oldRefreshToken: string): RefreshedTokens | null {
  const entry = recentRefreshCache.get(oldRefreshToken)
  if (!entry) {
    return null
  }
  if (entry.expiresAt <= Date.now() || isAccessTokenExpired(entry.accessToken)) {
    recentRefreshCache.delete(oldRefreshToken)
    return null
  }
  return {
    accessToken: entry.accessToken,
    refreshToken: entry.refreshToken,
  }
}

function setCachedRefreshResult(oldRefreshToken: string, tokens: RefreshedTokens): void {
  const now = Date.now()
  for (const [key, entry] of recentRefreshCache.entries()) {
    if (entry.expiresAt <= now) {
      recentRefreshCache.delete(key)
    }
  }
  if (recentRefreshCache.size >= MAX_REFRESH_CACHE_ENTRIES) {
    const oldestKey = recentRefreshCache.keys().next().value
    if (oldestKey !== undefined) {
      recentRefreshCache.delete(oldestKey)
    }
  }
  recentRefreshCache.set(oldRefreshToken, {
    ...tokens,
    expiresAt: now + REFRESH_RESULT_CACHE_TTL_MS,
  })
}

function invalidateCachedRefreshToken(refreshToken: string): void {
  recentRefreshCache.delete(refreshToken)
  for (const [key, entry] of recentRefreshCache.entries()) {
    if (entry.refreshToken === refreshToken) {
      recentRefreshCache.delete(key)
    }
  }
}

function isRefreshTokenRejected(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    ((error.statusCode !== undefined && REFRESH_REJECTED_STATUSES.has(error.statusCode)) ||
      (error.code !== undefined && REFRESH_TOKEN_REJECTED_CODES.has(error.code)))
  )
}

async function ensureFreshAccessToken(token: JWT): Promise<JWT> {
  const accessToken = token.accessToken as string | null | undefined
  const refreshToken = token.refreshToken as string | null | undefined
  if (!accessToken || !refreshToken) {
    return token
  }

  if (!isAccessTokenExpired(accessToken)) {
    return token
  }

  const cached = getCachedRefreshResult(refreshToken)
  if (cached) {
    token.accessToken = cached.accessToken
    if (cached.refreshToken) {
      token.refreshToken = cached.refreshToken
    }
    delete token.error
    return token
  }

  try {
    let refreshPromise = inFlightRefreshMap.get(refreshToken)
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken(refreshToken)
        .then((res) => {
          if (res?.success && res.data?.accessToken) {
            const refreshed: RefreshedTokens = {
              accessToken: res.data.accessToken,
              refreshToken: res.data.refreshToken,
            }
            setCachedRefreshResult(refreshToken, refreshed)
            return refreshed
          }
          return null
        })
        .finally(() => {
          inFlightRefreshMap.delete(refreshToken)
        })
      inFlightRefreshMap.set(refreshToken, refreshPromise)
    }

    const freshTokens = await refreshPromise
    if (freshTokens?.accessToken) {
      token.accessToken = freshTokens.accessToken
      if (freshTokens.refreshToken) {
        token.refreshToken = freshTokens.refreshToken
      }
      delete token.error
    } else {
      token.error = 'RefreshAccessTokenError'
    }
  } catch (error: unknown) {
    if (isRefreshTokenRejected(error)) {
      token.error = 'RefreshAccessTokenError'
    } else {
      delete token.error
    }
    console.error('Server-side token refresh failed:', {
      code: error instanceof ApiError ? error.code : undefined,
      status: error instanceof ApiError ? error.statusCode : undefined,
      message: error instanceof Error ? error.message : 'Unknown error',
    })
  }

  return token
}

export const options: NextAuthOptions = {
    secret: process.env.NEXTAUTH_SECRET,
    pages: {
        signIn: ROUTE_PATH.LOGIN,
        error: ROUTE_PATH.ERROR
    },
    session: {
        maxAge: SESSION_MAX_AGE_REMEMBER_ME,
    },
    jwt: {
        async encode(params) {
            // NextAuth resets exp on every encode; preserve the deadline chosen at sign-in.
            const sessionExpiresAt = params.token?.sessionExpiresAt;
            const maxAge = typeof sessionExpiresAt === 'number'
                ? Math.max(0, sessionExpiresAt - Math.floor(Date.now() / 1000))
                : params.maxAge;
            return encodeJwt({ ...params, maxAge });
        },
    },
    events: {
        async signOut({ token }) {
            if (typeof token.refreshToken === 'string') {
                invalidateCachedRefreshToken(token.refreshToken);
            }
            if (!token.refreshToken) {
                return;
            }
            try {
                await apiService({
                    baseUrl: process.env.NEXT_PUBLIC_API_URL,
                    endpoint: API_ROUTES.LOGOUT,
                    method: 'POST',
                    data: { refreshToken: token.refreshToken },
                    headers: token.accessToken
                        ? { Authorization: `Bearer ${token.accessToken}` }
                        : {},
                    retry: 0,
                });
            } catch (error) {
                console.error('Server-side logout failed:', error);
            }
        },
    },
    providers: [
        CredentialsProvider({
            id: "credentials",
            name: "credentials",
            credentials: {
                email: {
                    label: "Email:",
                    type: "email",
                    placeholder: "Enter your email"
                },
                password: {
                    label: "Password:",
                    type: "password",
                    placeholder: "Enter your password"
                },
                rememberMe: {
                    label: "Remember Me",
                    type: "text"
                }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }
                const rememberMe = credentials.rememberMe === 'true';
                try {
                    const res = await apiService({
                        baseUrl: process.env.NEXT_PUBLIC_API_URL,
                        endpoint: API_ROUTES.LOGIN,
                        method: 'POST',
                        data: {
                            email: credentials.email,
                            password: credentials.password,
                            rememberMe,
                        }
                    });
                    if (res?.success === false) {
                        if (isEmailNotVerified(res)) {
                            throw new Error('EMAIL_NOT_VERIFIED');
                        }
                        return null;
                    }
                    // Attach rememberMe flag to the user object for JWT callback
                    return { ...res.data, rememberMe };
                } catch (error: unknown) {
                    if (error instanceof ApiError && (isEmailNotVerified(error) || isEmailNotVerified(error.data))) {
                        throw new Error('EMAIL_NOT_VERIFIED');
                    }
                    const msg = error instanceof Error ? error.message : '';
                    if (msg === 'EMAIL_NOT_VERIFIED' || msg.includes('not verified') || msg.includes('"code":6') || msg.includes('code: 6')) {
                        throw new Error('EMAIL_NOT_VERIFIED');
                    }
                    return null;
                }
            }
        }),
        CredentialsProvider({
            id: "custom-oauth2",
            name: "custom-oauth2",
            credentials: {
                token: { label: "Token", type: "text" }
            },
            async authorize(credentials) {
                if (!credentials?.token) {
                    return null;
                }
                try {
                    const res = await apiService({
                        baseUrl: process.env.NEXT_PUBLIC_API_URL,
                        endpoint: '/api/v1/auth/me',
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${credentials.token}`
                        },
                        retry: 0
                    });
                    return res.data;
                } catch (error) {
                    return null;
                }
            }
        })
    ],
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                const rememberMe = 'rememberMe' in user
                    && (user as Record<string, unknown>).rememberMe === true;
                token = {
                    ...token,
                    ...user,
                    picture: user.imageUrl,
                    rememberMe,
                    sessionExpiresAt: Math.floor(Date.now() / 1000)
                        + (rememberMe ? SESSION_MAX_AGE_REMEMBER_ME : SESSION_MAX_AGE_DEFAULT),
                };
            }
            if (trigger === "update") {
                if (session?.role) {
                    token.role = session.role;
                }
                if (session?.imageUrl) {
                    token.picture = session.imageUrl;
                    token.imageUrl = session.imageUrl;
                }
            }
            return ensureFreshAccessToken(token);
        },
        async session({ session, token }) {
            if (token.error) {
                session.error = token.error;
            }
            if (session.user) {
                session.user.accessToken = token.accessToken;
                session.user.name = token.name;
                session.user.email = token.email;
                session.user.imageUrl = token.picture;
                session.user.role = token.role;
                session.user.id = token.userId;
            }
            if (typeof token.sessionExpiresAt === 'number') {
                session.expires = new Date(token.sessionExpiresAt * 1000).toISOString();
            }
            return session;
        }
    }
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

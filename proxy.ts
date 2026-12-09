import { getToken } from 'next-auth/jwt'
import { type NextRequestWithAuth, withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

import { ROUTE_PATH, USER_ROLES } from './app/lib/constants'

// API routes that must stay reachable without authentication.
// /api/auth/* is NextAuth itself; POST /api/views is rate-limited & deduplicated.
const PUBLIC_API_PATHS = ['/api/auth', '/api/views'] as const

function isPublicApiPath(pathname: string): boolean {
  return PUBLIC_API_PATHS.some((path) => pathname.startsWith(path))
}

export default withAuth(
  async function proxy(request: NextRequestWithAuth) {
    const { pathname } = request.nextUrl

    if (pathname.startsWith('/api/') || pathname.startsWith('/_next/')) {
      return NextResponse.next()
    }

    if (pathname.startsWith(ROUTE_PATH.DASHBOARD)) {
      const token =
        request.nextauth.token ??
        (await getToken({
          req: request,
          secret: process.env.NEXTAUTH_SECRET,
        }))

      if (!token) {
        const loginUrl = new URL(ROUTE_PATH.HOME, request.url)
        loginUrl.searchParams.set('auth', 'login')
        loginUrl.searchParams.set('callbackUrl', pathname)
        return NextResponse.redirect(loginUrl)
      }

      if (token.role !== USER_ROLES.ADMIN) {
        return NextResponse.redirect(new URL(ROUTE_PATH.HOME, request.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl
        if (isPublicApiPath(pathname)) {
          return true
        }
        if (pathname.startsWith(ROUTE_PATH.DASHBOARD)) {
          return true
        }
        return Boolean(token)
      },
    },
  },
)

export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*'],
}

// Ref: https://next-auth.js.org/configuration/nextjs#advanced-usage
import { getToken } from "next-auth/jwt";
import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { ROUTE_PATH, USER_ROLES } from "./app/lib/constants";

// API routes that must stay reachable without authentication. Anonymous view
// tracking (POST /api/views) lives here: the route itself is safe to be public
// because it is rate-limited, deduplicated and only ever increments a counter.
const PUBLIC_API_PATHS = ["/api/views"];

export default withAuth(
  // `withAuth` augments your `Request` with the user's token.
  async function proxy(request: NextRequestWithAuth) {
    // Bỏ qua các request tới static files
    // Chỉ áp dụng middleware cho các route không bắt đầu bằng /api/

    if (request.nextUrl.pathname.startsWith("/api/") || request.nextUrl.pathname.startsWith("/_next/")) {
      return NextResponse.next();
    }

    // Lấy token từ session
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    // Kiểm tra nếu route bắt đầu bằng /dashboard
    if (request.nextUrl.pathname.startsWith(ROUTE_PATH.DASHBOARD)) {
      if (!token) {
        // Nếu chưa đăng nhập, redirect về trang login
        return NextResponse.redirect(new URL(ROUTE_PATH.LOGIN, request.url));
      }

      // Kiểm tra role của user (giả sử role được lưu trong token)
      if (token.role !== USER_ROLES.ADMIN) {
        // Nếu không phải admin, redirect về trang chủ
        return NextResponse.redirect(new URL(ROUTE_PATH.HOME, request.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // `authorized` runs before the function above, so the public
      // allowlist has to be enforced here as well.
      authorized: ({ token, req }) => {
        if (PUBLIC_API_PATHS.some((path) => req.nextUrl.pathname.startsWith(path))) {
          return true;
        }
        return !!token;
      },
    },
  }
);

// Applies next-auth only to matching routes - can be regex
// Ref: https://nextjs.org/docs/app/api-reference/file-conventions/proxy#matcher
// Chỉ định các route cần được bảo vệ
export const config = {
  matcher: ["/api/:path*"],
};

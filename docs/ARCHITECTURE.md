# Architecture Guide

This document explains how `tieuphuongcrochet-webapp` is structured, how data and auth flow between Next.js and the Spring Boot backend (`crochetwebapp`), and how to add new pages or features cleanly.

## 1. Directory Map

```text
tieuphuongcrochet-webapp/
├── app/
│   ├── (storefront)/              # Public storefront routes (Header, Cover/Breadcrumbs, Footer)
│   │   ├── layout.tsx             # Server layout wrapping StorefrontShell
│   │   ├── page.tsx               # Home page ("/")
│   │   ├── shop/                  # /shop and /shop/[slug]
│   │   ├── free-patterns/         # /free-patterns and /free-patterns/[slug]
│   │   ├── blogs/                 # /blogs and /blogs/[slug]
│   │   ├── notifications/         # /notifications
│   │   ├── premium/capture/       # /premium/capture
│   │   ├── about/                 # /about
│   │   └── contact/               # /contact
│   ├── (account)/                 # User account area (dedicated cover shell; URL stays /profile/*)
│   │   └── profile/               # /profile/[slug], /profile/collections/[slug], /profile/delete-account
│   ├── (auth)/                    # Auth routes (/login, /register, /forgot-password, /reset-password, /oauth2/redirect, ...)
│   ├── (sitemap)/                 # Sitemap XML routes (/sitemap_index.xml)
│   ├── dashboard/                 # Admin dashboard (/dashboard/*) guarded by proxy.ts + Server session check
│   ├── api/                       # Route handlers (/api/auth, /api/r2-presigned, /api/views)
│   ├── components/
│   │   ├── ui/                    # Domain-agnostic primitives (admin-table, aspect-image, catalog-grid, file-upload, pdf-viewer, preview-image, rich-text-editor, ...)
│   │   ├── layout/                # Shells & chrome (storefront-header, storefront-footer, page-cover, admin-shell, theme-provider, ...)
│   │   └── features/              # Domain modules (auth, blogs, catalog, collections, comments, donate, home, notifications, patterns, premium, products, profile, social, video-popup, ...)
│   ├── context/                   # Global providers (AuthProvider, AuthModalProvider)
│   ├── hooks/                     # Shared client hooks (useRequireAuth)
│   ├── lib/
│   │   ├── api/                   # HTTP clients (httpClient, authHttpClient, endpoints)
│   │   ├── auth/                  # JWT & email verification helpers
│   │   ├── constants/             # Domain constants (auth, routes, upload, validation)
│   │   ├── services/              # Pure API services (no JSX or toast calls)
│   │   ├── types/                 # Domain & DTO TypeScript definitions
│   │   └── utils/                 # Pure utilities (date, filter, scroll, tree, upload)
│   ├── styles/                    # Shared Sass partials (_editor-view.scss)
│   ├── variables.module.scss      # Design tokens (colors, breakpoints, font sizes/weights)
│   ├── globals.scss               # Global reset, :root tokens, shared layout primitives (<200 lines)
│   └── layout.tsx                 # Thin Root Layout (next/font, AuthProvider, NextIntl, AntdRegistry, ThemeProvider)
├── docs/                          # Project documentation
├── i18n/                          # next-intl config, request loader, vi/en locale JSONs
├── public/                        # Static assets
├── tests/                         # Node test runner suites (tests/**/*.test.cjs)
├── .env.example                   # Safe environment variable template
└── proxy.ts                       # Next.js 16 request proxy (/dashboard & /api auth guard)
```

## 2. Server vs Client Component Boundaries

1. **Default to Server Components**: Route `page.tsx` and `layout.tsx` files are Server Components by default. They fetch initial data via `app/lib/services/*`, build SEO metadata (`generateMetadata`), and pass initial props down.
2. **Push `'use client'` to leaf components**: Only add `'use client'` where state, effects, event handlers, Ant Design interactive hooks, or browser APIs are required.
3. **Avoid duplicate SSR + Client mount fetches**: Client list views that receive `initialData` from a Server Component skip refetching on initial mount and only query from the client when pagination, filters, search, or mutations occur.
4. **Keep `services/` UI-free**: Functions in `app/lib/services/` return typed results and never call `notification` or `message`; Client Components handle toast feedback.

## 3. Core Data & Request Flows

### A. Storefront SSR + Interactive Client Flow

```text
Browser Request -> app/(storefront)/<route>/page.tsx (Server Component)
  -> app/lib/services/*Service.ts -> app/lib/api/httpClient.ts (or authHttpClient.ts)
  -> Spring Boot API (NEXT_PUBLIC_API_URL)
  -> Passes initialData to leaf Client Component (*Client / feature component)
  -> User interactions (filter/paginate/like/comment) call service -> update state & notify
```

### B. Authentication, JWT Refresh & Admin Guard (`proxy.ts`)

1. NextAuth (`app/api/auth/[...nextauth]/options.ts`) authenticates against the backend, stores `accessToken`, `refreshToken`, `role`, and session expiry in the JWT, and refreshes tokens automatically before expiry.
2. `authHttpClient` (`app/lib/api/authHttpClient.ts`) selects the right session source automatically:
   - **Server**: reads `getServerSession(authOptions)`.
   - **Client**: deduplicates in-flight `getSession()` calls and triggers `signOut()` on `RefreshAccessTokenError`.
3. `proxy.ts` matches `/dashboard/:path*` and `/api/:path*`:
   - Public allowlist: `/api/auth/*` and `/api/views`.
   - Other `/api/*` routes require a valid session token.
   - `/dashboard/*` requires `token.role === USER_ROLES.ADMIN` (otherwise redirects to `/?auth=login&callbackUrl=...` or `/`), reinforced by a server-side session check in `app/dashboard/layout.tsx`.

### C. Secure Upload Flow (Cloudflare R2 Presigned URLs)

1. Client uploads files via `POST /api/r2-presigned` (`multipart/form-data` with `files`, `page`, `category`).
2. `/api/r2-presigned` checks `getServerSession(authOptions)` (and enforces `ADMIN` role + mp4/webm/100MB validation for `settings/video-popups`).
3. Route handler requests a short-lived presigned URL from backend `POST /api/v1/uploads/presigned`, uploads the file directly to R2 via `PUT`, and returns `{ fileName, fileContent, objectKey }`.

### D. Internationalization (`next-intl`)

- Active locale is stored in the `NEXT_CROCHET_LOCALE` cookie (`app/lib/services/locale.ts`, defaulting to `'vi'`).
- Messages live in `i18n/locales/vi.json` and `i18n/locales/en.json`.
- In development, `i18n/request.ts` compares keys across all locales and logs missing keys.

## 4. Cookbook: Adding a New Feature in 5 Steps

1. **Define types & endpoints**: Add domain types in `app/lib/types/<domain>.ts` (re-export from `index.ts`) and route constants in `app/lib/api/endpoints.ts`.
2. **Add pure service functions**: Create `app/lib/services/<domain>Service.ts` using `httpClient` or `authHttpClient` with explicit return types and no UI side effects.
3. **Build feature UI + CSS Module**: Create `app/components/features/<kebab-case-feature>/` with `<Component>.tsx` and `<Component>.module.scss` (`@use '@/app/variables.module.scss' as *;`, `camelCase` class names, `:global(.ant-...)` scoped when overriding AntD). Reuse primitives from `app/components/ui/`.
4. **Wire the route**: Add a thin Server Component `page.tsx` under the appropriate Route Group (`(storefront)`, `(account)`, `(auth)`, or `dashboard`) and pass SSR data to the client leaf.
5. **Verify quality gates**: Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before committing.

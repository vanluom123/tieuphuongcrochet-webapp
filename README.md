# Tiểu Phương Crochet Web Application

Next.js 16 App Router storefront, community pattern library, and admin dashboard for Tiểu Phương Crochet.

## Tech Stack

- **Framework**: Next.js 16.4 (App Router, React 19, standalone build output)
- **Language**: TypeScript 5 (`strict: true`)
- **UI & Styling**: Ant Design 5, CSS Modules (`*.module.scss`), Sass (`@use`)
- **Auth**: NextAuth v4 (Credentials + OAuth2 + automatic JWT refresh)
- **i18n**: `next-intl` v4 (`vi` default, `en`)
- **Storage & Infra**: Cloudflare R2 via `/api/r2-presigned` + Spring Boot backend (`crochetwebapp`), Upstash Redis (`/api/views`)

## Prerequisites

- **Node.js 24.x** (see `.nvmrc` and `package.json` `engines.node`)
- npm (bundled with Node.js 24)
- Running backend API (`crochetwebapp`) or staging API URL

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in your local values:

   ```bash
   cp .env.example .env.local
   ```

   Never expose storage secrets or `NEXTAUTH_SECRET` with a `NEXT_PUBLIC_` prefix. R2 credentials live in the backend service (`crochetwebapp`), while the frontend requests short-lived presigned URLs through `/api/r2-presigned`. See [Cloudflare R2 Integration](./docs/cloudflare-r2-integration.md) for upload details.

3. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production standalone bundle |
| `npm run start` | Run built production server |
| `npm run lint` | Run ESLint across the repository (`no-explicit-any` and `no-unused-vars` enforced) |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm test` | Run Node.js test suite (`tests/**/*.test.cjs`) |

## Documentation

- [Architecture & Developer Guide](./docs/ARCHITECTURE.md) — folder structure, Server/Client boundaries, auth/upload/i18n data flows, and step-by-step cookbook for adding features.
- [Cloudflare R2 Integration](./docs/cloudflare-r2-integration.md) — presigned upload architecture and bucket setup.

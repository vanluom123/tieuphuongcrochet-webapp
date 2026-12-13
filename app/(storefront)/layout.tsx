import type { ReactNode } from 'react'

import StorefrontShell from '@/app/components/layout/storefront-shell/StorefrontShell'

export default function StorefrontLayout({ children }: { children: ReactNode }) {
  return <StorefrontShell>{children}</StorefrontShell>
}

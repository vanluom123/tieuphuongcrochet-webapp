import AccountShell from '@/app/components/layout/account-shell/AccountShell'

import type { ReactNode } from 'react'

interface ProfileLayoutProps {
  readonly children: ReactNode
}

export default function ProfileLayout({ children }: ProfileLayoutProps) {
  return <AccountShell>{children}</AccountShell>
}

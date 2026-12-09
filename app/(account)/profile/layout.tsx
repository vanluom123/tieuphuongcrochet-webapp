import type { ReactNode } from 'react'

import AccountShell from '@/app/components/layout/account-shell/AccountShell'

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return <AccountShell>{children}</AccountShell>
}

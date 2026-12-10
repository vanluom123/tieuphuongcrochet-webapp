import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

import { readOnlySessionOptions } from '@/app/api/auth/[...nextauth]/options'
import AdminShell from '@/app/components/layout/admin-shell/AdminShell'
import { ROUTE_PATH, USER_ROLES } from '@/app/lib/constants'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(readOnlySessionOptions)

  if (!session) {
    redirect(`${ROUTE_PATH.LOGIN}?callbackUrl=${ROUTE_PATH.DASHBOARD}`)
  }

  if (session.user?.role !== USER_ROLES.ADMIN) {
    redirect(ROUTE_PATH.HOME)
  }

  return <AdminShell>{children}</AdminShell>
}

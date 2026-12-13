import { Suspense } from 'react'

import AuthRouteRedirect from '@/app/components/features/auth/AuthRouteRedirect'

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <AuthRouteRedirect auth="register" />
    </Suspense>
  )
}

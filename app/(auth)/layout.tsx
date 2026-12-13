import type { ReactNode } from 'react'

interface AuthLayoutProps {
  readonly children: ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return children
}

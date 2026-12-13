import { Layout } from 'antd'

import type { ReactNode } from 'react'

interface AccountShellProps {
  readonly children: ReactNode
}

export default function AccountShell({ children }: AccountShellProps) {
  return <Layout className="layout-wrap">{children}</Layout>
}

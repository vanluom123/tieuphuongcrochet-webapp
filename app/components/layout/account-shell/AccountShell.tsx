'use client'

import { useCallback, useState } from 'react'
import dynamic from 'next/dynamic'

import { GiftOutlined } from '@ant-design/icons'
import { FloatButton, Layout, Tooltip } from 'antd'

import type { ReactNode } from 'react'

const DonateModal = dynamic(() => import('@/app/components/features/donate'), { ssr: false })

const DONATE_BUTTON_STYLE = { backgroundColor: '#ff4d4f' } as const
const GIFT_ICON = <GiftOutlined />

interface AccountShellProps {
  children: ReactNode
}

export default function AccountShell({ children }: AccountShellProps) {
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false)

  const toggleDonateModal = useCallback(() => {
    setIsDonateModalOpen((prev) => !prev)
  }, [])

  return (
    <Layout className="layout-wrap">
      {children}
      <Tooltip title="Ủng hộ website" placement="left">
        <FloatButton
          icon={GIFT_ICON}
          type="primary"
          style={DONATE_BUTTON_STYLE}
          onClick={toggleDonateModal}
          className="float-btn-donate"
        />
      </Tooltip>
      {isDonateModalOpen ? <DonateModal isOpen onClose={toggleDonateModal} /> : null}
    </Layout>
  )
}

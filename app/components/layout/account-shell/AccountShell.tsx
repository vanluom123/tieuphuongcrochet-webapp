'use client'

import { useCallback, useState, type ReactNode } from 'react'
import { GiftOutlined } from '@ant-design/icons'
import { FloatButton, Layout, Tooltip } from 'antd'

import DonateModal from '@/app/components/features/donate'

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
          icon={<GiftOutlined />}
          type="primary"
          style={{ backgroundColor: '#ff4d4f' }}
          onClick={toggleDonateModal}
          className="float-btn-donate"
        />
      </Tooltip>
      <DonateModal isOpen={isDonateModalOpen} onClose={toggleDonateModal} />
    </Layout>
  )
}

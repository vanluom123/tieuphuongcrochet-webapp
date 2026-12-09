'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { GiftOutlined } from '@ant-design/icons'
import { FloatButton, Layout, Tooltip } from 'antd'
import { Content } from 'antd/es/layout/layout'

import CoverPage from '@/app/components/layout/page-cover'
import DonateModal from '@/app/components/features/donate'
import FooterPage from '@/app/components/layout/storefront-footer'
import Navigation from '@/app/components/layout/storefront-header'
import VideoPopup from '@/app/components/features/video-popup/VideoPopup'
import { ROUTE_PATH } from '@/app/lib/constants'
import { animationHeader, onScrollBody } from '@/app/lib/utils'

interface StorefrontShellProps {
  children: ReactNode
}

export default function StorefrontShell({ children }: StorefrontShellProps) {
  const pathname = usePathname()
  const currentNav = `/${pathname.split('/')[1] || ''}`
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false)

  const toggleDonateModal = useCallback(() => {
    setIsDonateModalOpen((prev) => !prev)
  }, [])

  const handleSetCurrentNav = useCallback((newNav: string) => {
    if (newNav !== ROUTE_PATH.HOME) {
      animationHeader()
    }
  }, [])

  useEffect(() => {
    if (currentNav !== ROUTE_PATH.HOME) {
      animationHeader()
    }

    const navs = pathname.split('/')
    if (navs.length <= 2) {
      window.scrollTo(0, 0)
    } else {
      onScrollBody('.content-wrap')
    }
  }, [pathname, currentNav])

  return (
    <Layout className="layout-wrap">
      <Navigation currentNav={currentNav} setCurrentNav={handleSetCurrentNav} />
      <CoverPage />
      <Content className="content-wrap container">{children}</Content>
      <FooterPage currentNav={currentNav} />
      <FloatButton.BackTop className="float-btn-back-top" visibilityHeight={0} />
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
      <VideoPopup />
    </Layout>
  )
}

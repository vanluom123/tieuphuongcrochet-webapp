'use client'

import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'

import { GiftOutlined } from '@ant-design/icons'
import { FloatButton, Layout, Tooltip } from 'antd'

import CoverPage from '@/app/components/layout/page-cover'
import FooterPage from '@/app/components/layout/storefront-footer'
import Navigation from '@/app/components/layout/storefront-header'
import { ROUTE_PATH } from '@/app/lib/constants'
import { animationHeader, onScrollBody } from '@/app/lib/utils'

import type { ReactNode } from 'react'

const { Content } = Layout

const DonateModal = dynamic(() => import('@/app/components/features/donate'), { ssr: false })
const VideoPopup = dynamic(() => import('@/app/components/features/video-popup/VideoPopup'), {
  ssr: false,
})

const DONATE_BUTTON_STYLE = { backgroundColor: '#ff4d4f' } as const
const GIFT_ICON = <GiftOutlined />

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
          icon={GIFT_ICON}
          type="primary"
          style={DONATE_BUTTON_STYLE}
          onClick={toggleDonateModal}
          className="float-btn-donate"
        />
      </Tooltip>
      {isDonateModalOpen ? <DonateModal isOpen onClose={toggleDonateModal} /> : null}
      <VideoPopup />
    </Layout>
  )
}

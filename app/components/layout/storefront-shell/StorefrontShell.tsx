'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'

import { GiftOutlined } from '@ant-design/icons'
import { FloatButton, Layout, Tooltip } from 'antd'

import CoverPage from '@/app/components/layout/page-cover'
import FooterPage from '@/app/components/layout/storefront-footer'
import Navigation from '@/app/components/layout/storefront-header'
import { useScrollReveal } from '@/app/hooks/useScrollReveal'
import { onScrollBody } from '@/app/lib/utils/scroll'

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
  const contentRef = useRef<HTMLElement | null>(null)
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false)

  const toggleDonateModal = useCallback(() => {
    setIsDonateModalOpen((prev) => !prev)
  }, [])

  useScrollReveal(contentRef, pathname)

  useEffect(() => {
    const navs = pathname.split('/')
    if (navs.length <= 2) {
      window.scrollTo(0, 0)
    } else {
      onScrollBody('.content-wrap')
    }
  }, [pathname])

  return (
    <Layout className="layout-wrap">
      <Navigation currentNav={currentNav} />
      <CoverPage />
      <Content ref={contentRef} className="content-wrap container">
        {children}
      </Content>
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

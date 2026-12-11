'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { MenuOutlined } from '@ant-design/icons'
import { Layout } from 'antd'

import NotificationBell from '@/app/components/features/notifications/NotificationBell'
import { ROUTE_PATH } from '@/app/lib/constants'
import logo from '@/public/logo.png'

import Languages from './Languages'
import MenuNav from './MenuNav'
import SidebarNav from './Sidebar'
import UserAccount from './UserAccount'

import styles from './StorefrontHeader.module.scss'

const { Header } = Layout

interface NavigationProps {
  currentNav: string
  setCurrentNav: (nav: string) => void
}

const Navigation = ({ currentNav, setCurrentNav }: NavigationProps) => {
  const [isOpenSidebar, setIsOpenSidebar] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const nav = pathname.split('/')[1] || ''
    setCurrentNav(`/${nav}`)
  }, [pathname, setCurrentNav])

  const onClickNav = useCallback(
    (e: { key: string }) => {
      const key = e.key
      if (key) {
        setCurrentNav(key)
        setIsOpenSidebar(false)
      }
    },
    [setCurrentNav],
  )

  const onHome = useCallback(() => {
    setCurrentNav(ROUTE_PATH.HOME)
  }, [setCurrentNav])

  const handleOpenSidebar = useCallback(() => {
    setIsOpenSidebar(true)
  }, [])

  return (
    <>
      <Header className={`${styles.headerWrap} header-wrap`}>
        <div className={`${styles.headerUser} header-user`}>
          <div className={styles.sidebarMenuIcon}>
            <MenuOutlined onClick={handleOpenSidebar} />
          </div>
          <div className={styles.headerLogo}>
            <Link href={ROUTE_PATH.HOME} onClick={onHome}>
              <div className={`${styles.logoWrapper} logo-wrapper`}>
                <Image
                  className={styles.imageLogo}
                  fill
                  priority
                  src={logo.src}
                  sizes="(min-width: 768px) 120px, 50px"
                  alt="Tiệm len Tiểu Phương"
                />
              </div>
            </Link>
          </div>
          <div className={styles.headerRight}>
            <Languages />
            <NotificationBell />
            <UserAccount />
          </div>
        </div>

        <MenuNav mode="horizontal" onClickNav={onClickNav} currentNav={currentNav} />
      </Header>

      <SidebarNav isOpenSidebar={isOpenSidebar} setIsOpenSidebar={setIsOpenSidebar}>
        <MenuNav mode="inline" onClickNav={onClickNav} currentNav={currentNav} />
      </SidebarNav>
    </>
  )
}

export default Navigation

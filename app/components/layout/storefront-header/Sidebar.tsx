'use client'

import { memo, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { Drawer } from 'antd'
import { useTranslations } from 'next-intl'

import { ROUTE_PATH } from '@/app/lib/constants'
import logo from '@/public/logo.png'

import type { ReactNode } from 'react'

import styles from './StorefrontHeader.module.scss'

interface SidebarNavProps {
  isOpenSidebar: boolean
  setIsOpenSidebar: (isOpen: boolean) => void
  children: ReactNode
}

const SidebarNav = memo(({ isOpenSidebar, setIsOpenSidebar, children }: SidebarNavProps) => {
  const t = useTranslations('App')
  const handleClose = useCallback(() => setIsOpenSidebar(false), [setIsOpenSidebar])

  return (
    <Drawer
      width={340}
      className={styles.drawerMenu}
      placement="left"
      open={isOpenSidebar}
      onClose={handleClose}
      extra={
        <Link href={ROUTE_PATH.HOME} className={styles.drawerMenuHeaderLogo}>
          <Image width={50} height={50} src={logo} alt="Tiểu Phương crochet" />
          <span className={styles.logoText}>{t('title_mobile')}</span>
        </Link>
      }
    >
      {children}
    </Drawer>
  )
})

SidebarNav.displayName = 'SidebarNav'

export default SidebarNav

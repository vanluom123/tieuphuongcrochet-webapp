'use client'

import { memo, useMemo } from 'react'
import Link from 'next/link'

import { Menu } from 'antd'
import { useTranslations } from 'next-intl'

import { MENU_NAV } from '@/app/lib/constants'

import type { MenuProps } from 'antd'

import styles from './StorefrontHeader.module.scss'

type MenuType = 'vertical' | 'horizontal' | 'inline'

interface MenuNavProps {
  mode: MenuType
  onClickNav: (e: { key: string }) => void
  currentNav: string
}

const MenuNav = ({ mode, onClickNav, currentNav }: MenuNavProps) => {
  const t = useTranslations('MenuNav')

  const menuItems: MenuProps['items'] = useMemo(
    () =>
      MENU_NAV.map((item) => ({
        key: item.path,
        label: (
          <Link href={item.path} rel="noreferrer">
            {t(item.name)}
          </Link>
        ),
      })),
    [t],
  )

  const selectedKeys = useMemo(() => [currentNav], [currentNav])

  return (
    <Menu
      className={styles.headerSidebar}
      mode={mode}
      onClick={onClickNav}
      selectedKeys={selectedKeys}
      items={menuItems}
    />
  )
}

export default memo(MenuNav)

'use client'

import { useCallback, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { Button, Layout, Menu, theme } from 'antd'

import NavLinksDashboard, { sidebarItems } from '@/app/components/layout/admin-nav'
import { ROUTE_PATH } from '@/app/lib/constants'
import logo from '@/public/logo.png'

import styles from './AdminShell.module.scss'

const { Header, Sider, Content, Footer } = Layout

interface AdminShellProps {
  children: ReactNode
}

export default function AdminShell({ children }: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(true)
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken()
  const toggleCollapsed = useCallback(() => setCollapsed((prev) => !prev), [])
  const pathname = usePathname()
  const router = useRouter()

  const getTitle = () => {
    const pathnameArr = pathname.split('/')
    return pathnameArr[pathnameArr.length - 1]
  }

  const onSelectItem = ({ key }: { key: string }) => {
    router.push(key)
  }

  return (
    <Layout className={`${styles.adminPageLayout} admin-page-layout`}>
      <Header
        className={`${styles.header} admin-page-layout__header`}
        style={{ background: colorBgContainer }}
      >
        <div className={styles.logoSidebar}>
          <Link href={ROUTE_PATH.HOME}>
            <Image width={75} height={75} priority src={logo} alt="Tiệm len Tiểu Phương" />
          </Link>
        </div>
        <Button
          className={`${styles.collapseToggle} ${styles.sidebarLargeScreen} siderbar-large-screen`}
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggleCollapsed}
        />
        <span className={styles.tableTitle}>{getTitle()}</span>
      </Header>

      <Layout className={`${styles.content} admin-page-layout__content`}>
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          theme="light"
          className={`${styles.sidebarLargeScreen} siderbar-large-screen`}
        >
          <NavLinksDashboard />
        </Sider>
        <Content
          className={styles.mainContent}
          style={{
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          {children}
        </Content>
      </Layout>
      <Footer
        className={`${styles.footer} ${styles.sidebarSmallScreen} admin-page-layout__footer siderbar-small-screen`}
      >
        <Menu
          mode="horizontal"
          defaultSelectedKeys={[ROUTE_PATH.DASHBOARD]}
          items={sidebarItems}
          onSelect={onSelectItem}
        />
      </Footer>
    </Layout>
  )
}

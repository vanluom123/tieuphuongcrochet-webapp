'use client'

import { useCallback, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { Button, Layout, Menu, theme } from 'antd'

import NavLinksDashboard, { sidebarItems } from '@/app/components/nav-link-dashboard'
import { ROUTE_PATH } from '@/app/lib/constants'
import logo from '@/public/logo.png'
import '@/app/ui/dashboard.scss'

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
    <Layout className="admin-page-layout">
      <Header
        className="admin-page-layout__header"
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: 0,
          background: colorBgContainer,
          height: 76,
        }}
      >
        <div className="logo-sidebar">
          <Link href={ROUTE_PATH.HOME}>
            <Image width={75} height={75} priority src={logo} alt="Tiệm len Tiểu Phương" />
          </Link>
        </div>
        <Button
          className="siderbar-large-screen"
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggleCollapsed}
          style={{
            fontSize: '16px',
            width: 40,
          }}
        />
        <span className="table-title">{getTitle()}</span>
      </Header>

      <Layout className="admin-page-layout__content">
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          theme="light"
          className="siderbar-large-screen"
        >
          <NavLinksDashboard />
        </Sider>
        <Content
          style={{
            margin: '24px 16px',
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          {children}
        </Content>
      </Layout>
      <Footer className="admin-page-layout__footer siderbar-small-screen">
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

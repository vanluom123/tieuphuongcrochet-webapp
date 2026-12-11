'use client'

import '@ant-design/v5-patch-for-react-19'

import { App, ConfigProvider } from 'antd'

import Notify from '@/app/lib/notify'

import type { ReactNode } from 'react'
import type { ThemeConfig } from 'antd'

const THEME_CONFIG: ThemeConfig = {
  token: {
    colorPrimary: '#fc8282',
    colorText: '#292929',
    colorTextSecondary: '#707070',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#ff4d4f',
    colorInfo: '#1677ff',
    colorLink: '#1677ff',
    fontFamily: "var(--font-rubik), 'HelveticaNeue', 'Helvetica Neue', sans-serif",
  },
  components: {
    Segmented: {
      itemSelectedBg: '#fecdcd',
    },
  },
}

const NOTIFICATION_CONFIG = { placement: 'topRight' } as const

interface Props {
  children: ReactNode
}

export function ThemeProvider({ children }: Props) {
  return (
    <ConfigProvider theme={THEME_CONFIG}>
      <App component={false} notification={NOTIFICATION_CONFIG}>
        <Notify />
        {children}
      </App>
    </ConfigProvider>
  )
}

'use client'

import { useCallback, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'

import {
  DashboardOutlined,
  LoginOutlined,
  LogoutOutlined,
  StarOutlined,
  UserAddOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { App, Avatar, Button, Dropdown } from 'antd'
import { signOut, useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import PremiumCrown from '@/app/components/features/premium/PremiumCrown'
import { useAuthModal } from '@/app/context/AuthModalProvider'
import { ROUTE_PATH, USER_ROLES } from '@/app/lib/constants'

import type { MenuProps } from 'antd'

import styles from './StorefrontHeader.module.scss'

const PremiumUpgradeModal = dynamic(
  () => import('@/app/components/features/premium/PremiumUpgradeModal'),
  { ssr: false },
)

const USER_ICON = <UserOutlined />
const DASHBOARD_ICON = <DashboardOutlined />
const LOGOUT_ICON = <LogoutOutlined />
const LOGIN_ICON = <LoginOutlined />
const REGISTER_ICON = <UserAddOutlined />
const UPGRADE_ICON = <StarOutlined className={styles.upgradePremiumIcon} />

const UserAccount = () => {
  const { modal } = App.useApp()
  const { data: session } = useSession()
  const t = useTranslations('UserAccount')
  const router = useRouter()
  const { openAuth } = useAuthModal()
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false)

  const userAvatar = session?.user?.imageUrl
  const userId = session?.user?.id
  const userRole = session?.user?.role
  const isPremiumUser = userRole === USER_ROLES.PREMIUM_USER

  const handleClosePremiumModal = useCallback(() => {
    setIsPremiumModalOpen(false)
  }, [])

  const items = useMemo<MenuProps['items']>(
    () => [
      {
        key: 'user_profile',
        label: t('profile'),
        icon: USER_ICON,
        onClick: () => {
          router.push(`${ROUTE_PATH.PROFILE}/${userId}`)
        },
      },
      ...(userRole === USER_ROLES.ADMIN
        ? [
            {
              key: 'dashboard',
              label: t('dashboard'),
              icon: DASHBOARD_ICON,
              onClick: () => {
                router.push(ROUTE_PATH.DASHBOARD)
              },
            },
          ]
        : []),
      ...(userRole === USER_ROLES.USER
        ? [
            {
              key: 'upgrade_premium',
              label: t('upgrade_premium') || 'Upgrade Premium',
              icon: UPGRADE_ICON,
              onClick: () => {
                setIsPremiumModalOpen(true)
              },
            },
          ]
        : []),
      {
        key: 'logout',
        label: t('logout'),
        icon: LOGOUT_ICON,
        onClick: () => {
          modal.confirm({
            title: t('logout_confirm'),
            onOk: () => {
              signOut({ callbackUrl: ROUTE_PATH.HOME })
            },
          })
        },
      },
    ],
    [userId, userRole, t, router, modal],
  )

  const loginMenu = useMemo(
    () => [
      {
        key: 'login',
        label: t('sign_in'),
        icon: LOGIN_ICON,
        onClick: () => {
          openAuth('login')
        },
      },
      {
        key: 'register',
        label: t('register'),
        icon: REGISTER_ICON,
        onClick: () => {
          openAuth('register')
        },
      },
    ],
    [t, openAuth],
  )

  return (
    <>
      <span className={styles.userMenu}>
        <Dropdown arrow menu={{ items: session?.user?.email ? items : loginMenu }}>
          <Button
            shape="circle"
            className={styles.userMenuIcon}
            icon={
              <span
                className={`${styles.userAvatarContainer} ${isPremiumUser ? styles.premiumAvatar : ''}`}
              >
                {userAvatar ? (
                  <Avatar src={userAvatar} size={32} />
                ) : (
                  <Avatar className={styles.defaultUserAvatar} icon={USER_ICON} size={32} />
                )}
                {isPremiumUser ? <PremiumCrown /> : null}
              </span>
            }
          />
        </Dropdown>
      </span>
      {isPremiumModalOpen ? <PremiumUpgradeModal open onClose={handleClosePremiumModal} /> : null}
    </>
  )
}

export default UserAccount

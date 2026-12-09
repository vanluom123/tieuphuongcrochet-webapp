'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { App, Avatar, Button, Dropdown } from 'antd'
import {
  DashboardOutlined,
  LoginOutlined,
  LogoutOutlined,
  StarOutlined,
  UserAddOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { signOut, useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import PremiumCrown from '@/app/components/features/premium/PremiumCrown'
import PremiumUpgradeModal from '@/app/components/features/premium/PremiumUpgradeModal'
import { useAuthModal } from '@/app/context/AuthModalProvider'
import { ROUTE_PATH, USER_ROLES } from '@/app/lib/constants'

import type { MenuProps } from 'antd'

import styles from './StorefrontHeader.module.scss'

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

  const items = useMemo<MenuProps['items']>(
    () => [
      {
        key: 'user_profile',
        label: t('profile'),
        icon: <UserOutlined />,
        onClick: () => {
          router.push(`${ROUTE_PATH.PROFILE}/${userId}`)
        },
      },
      ...(userRole === USER_ROLES.ADMIN
        ? [
            {
              key: 'dashboard',
              label: t('dashboard'),
              icon: <DashboardOutlined />,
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
              icon: <StarOutlined className={styles.upgradePremiumIcon} />,
              onClick: () => {
                setIsPremiumModalOpen(true)
              },
            },
          ]
        : []),
      {
        key: 'logout',
        label: t('logout'),
        icon: <LogoutOutlined />,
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
        icon: <LoginOutlined />,
        onClick: () => {
          openAuth('login')
        },
      },
      {
        key: 'register',
        label: t('register'),
        icon: <UserAddOutlined />,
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
                  <Avatar className={styles.defaultUserAvatar} icon={<UserOutlined />} size={32} />
                )}
                {isPremiumUser && <PremiumCrown />}
              </span>
            }
          />
        </Dropdown>
      </span>
      <PremiumUpgradeModal open={isPremiumModalOpen} onClose={() => setIsPremiumModalOpen(false)} />
    </>
  )
}

export default UserAccount

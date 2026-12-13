'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import {
  BellOutlined,
  CheckOutlined,
  CommentOutlined,
  FileOutlined,
  ReadOutlined,
  ShoppingOutlined,
} from '@ant-design/icons'
import { Avatar, Badge, Button, Empty, List, Popover, Spin, Typography } from 'antd'
import { useSession } from 'next-auth/react'
import { useLocale, useTranslations } from 'next-intl'

import { notificationService } from '@/app/lib/services/notificationService'
import { timeUtils } from '@/app/lib/utils'

import type { Notification } from '@/app/lib/services/notificationService'

import styles from './NotificationBell.module.scss'

const { Text, Title } = Typography

const DEFAULT_BELL_ICON = <BellOutlined />
const CHECK_ICON = <CheckOutlined />
const SPIN_NODE = (
  <div className={styles.notificationLoading}>
    <Spin />
  </div>
)

const NOTIFICATION_TYPE_ICONS: Record<string, React.ReactNode> = {
  COMMENT: <CommentOutlined />,
  SYSTEM: DEFAULT_BELL_ICON,
  NEW_PATTERN: <FileOutlined />,
  NEW_PRODUCT: <ShoppingOutlined />,
  NEW_BLOG: <ReadOutlined />,
}

const NotificationBell: React.FC = () => {
  const { data: session } = useSession()
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(false)
  const [visible, setVisible] = useState<boolean>(false)
  const t = useTranslations('Notification')
  const locale = useLocale()

  const userId = session?.user?.id

  useEffect(() => {
    if (!userId) return

    let cancelled = false
    const loadUnreadCount = async () => {
      try {
        const count = await notificationService.getUnreadCount()
        if (!cancelled) {
          setUnreadCount(count)
        }
      } catch (error: unknown) {
        console.error('Error fetching unread count:', error)
      }
    }

    void loadUnreadCount()
    const interval = setInterval(() => {
      void loadUnreadCount()
    }, 30000)

    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [userId])

  if (!userId) return null

  const handleOpenChange = (nextVisible: boolean) => {
    setVisible(nextVisible)
    if (!nextVisible) return

    setLoading(true)
    notificationService
      .getNotifications(0, 5)
      .then((response) => {
        setNotifications(response.contents)
      })
      .catch((error: unknown) => {
        console.error('Error fetching notifications:', error)
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const handleNotificationClick = (notification: Notification) => {
    notificationService
      .markAsRead(notification.id)
      .then(async () => {
        const count = await notificationService.getUnreadCount()
        setUnreadCount(count)
        setNotifications((prevNotifications) =>
          prevNotifications.map((n) => (n.id === notification.id ? { ...n, read: true } : n)),
        )
      })
      .catch((error: unknown) => console.error('Error marking notification as read:', error))

    if (notification.link) {
      router.push(notification.link)
      setVisible(false)
    }
  }

  const markAllAsRead = () => {
    notificationService
      .markAllAsRead()
      .then(() => {
        setUnreadCount(0)
        setNotifications((prevNotifications) =>
          prevNotifications.map((n) => ({ ...n, read: true })),
        )
      })
      .catch((error: unknown) => console.error('Error marking all as read:', error))
  }

  const viewAllNotifications = () => {
    router.push('/notifications')
    setVisible(false)
  }

  const notificationContent = (
    <div className={styles.notificationPopup}>
      <div className={styles.notificationHeader}>
        <Title level={5}>{t('title')}</Title>
        {unreadCount > 0 ? (
          <Button type="text" size="small" icon={CHECK_ICON} onClick={markAllAsRead}>
            {t('mark_all_as_read')}
          </Button>
        ) : null}
      </div>

      <div className={styles.notificationContent}>
        {loading ? (
          SPIN_NODE
        ) : notifications.length > 0 ? (
          <List
            dataSource={notifications}
            renderItem={(notification) => (
              <List.Item
                className={`${styles.notificationItem} ${!notification.read ? styles.unread : ''}`.trim()}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className={styles.notificationItemAvatar}>
                  <div className={styles.avatarContainer}>
                    <Avatar
                      size={32}
                      src={notification.senderImageUrl}
                      className={styles.userAvatar}
                    >
                      {notification.senderName
                        ? notification.senderName.charAt(0).toUpperCase()
                        : '?'}
                    </Avatar>
                    <div className={styles.notificationBadge}>
                      {NOTIFICATION_TYPE_ICONS[notification.notificationType] ?? DEFAULT_BELL_ICON}
                    </div>
                  </div>
                </div>
                <div className={styles.notificationItemContent}>
                  <Text strong>{notification.title}</Text>
                  <Text>{notification.message}</Text>
                  <Text type="secondary" className={styles.notificationTime}>
                    {timeUtils.timeAgo(notification.createdAt, locale)}
                  </Text>
                </div>
              </List.Item>
            )}
          />
        ) : (
          <Empty description={t('no_notifications')} />
        )}
      </div>

      <div className={styles.notificationFooter}>
        <Button type="link" onClick={viewAllNotifications}>
          {t('view_all')}
        </Button>
      </div>
    </div>
  )

  return (
    <div className={styles.notificationBell}>
      <Popover
        content={notificationContent}
        trigger="click"
        open={visible}
        onOpenChange={handleOpenChange}
        overlayClassName={styles.notificationPopover}
      >
        <button type="button" className={styles.bellTrigger} aria-label={t('title')}>
          <Badge count={unreadCount} overflowCount={99}>
            <BellOutlined className={styles.bellIcon} />
          </Badge>
        </button>
      </Popover>
    </div>
  )
}

export default NotificationBell

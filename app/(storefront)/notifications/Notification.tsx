'use client'

import { startTransition, useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

import { CheckOutlined, DeleteOutlined } from '@ant-design/icons'
import { App, Button, Empty, List, Pagination, Popconfirm, Typography } from 'antd'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import NotificationCard from '@/app/components/features/notifications/NotificationCard'
import { useAuthModal } from '@/app/context/AuthModalProvider'
import { ROUTE_PATH } from '@/app/lib/constants'
import { notificationService } from '@/app/lib/services/notificationService'

import type { Notification } from '@/app/lib/services/notificationService'

import styles from './Notification.module.scss'

const { Title } = Typography

const CHECK_ICON = <CheckOutlined />
const DELETE_ICON = <DeleteOutlined />

const NotificationsPage = () => {
  const { data: session, status } = useSession()
  const { openAuth } = useAuthModal()
  const { message } = App.useApp()
  const router = useRouter()
  const t = useTranslations('Notification')

  const [notifications, setNotifications] = useState<Notification[]>([])
  const [total, setTotal] = useState<number>(0)
  const [page, setPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(10)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  const userId = session?.user?.id
  const queryKey = userId ? `${userId}:${page}:${pageSize}` : null
  const loading = queryKey !== null && loadedKey !== queryKey

  useEffect(() => {
    if (status === 'unauthenticated') {
      openAuth('login', { callbackUrl: ROUTE_PATH.NOTIFICATIONS })
    }
  }, [status, openAuth])

  useEffect(() => {
    if (!queryKey) return

    let cancelled = false
    notificationService
      .getNotifications(page - 1, pageSize)
      .then((response) => {
        if (cancelled) return
        setNotifications(response.contents)
        setTotal(response.totalElements)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        console.error('Error fetching notifications:', error)
        message.error(t('error.fetch'))
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedKey(queryKey)
        }
      })

    return () => {
      cancelled = true
    }
  }, [queryKey, page, pageSize, message, t])

  const handleMarkAsRead = useCallback(
    async (notificationId: string) => {
      try {
        await notificationService.markAsRead(notificationId)
        setNotifications((prevNotifications) =>
          prevNotifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
        )
      } catch (error: unknown) {
        console.error('Error marking notification as read:', error)
        message.error(t('error.mark_as_read'))
      }
    },
    [message, t],
  )

  const handleMarkAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead()
      setNotifications((prevNotifications) => prevNotifications.map((n) => ({ ...n, read: true })))
      message.success(t('success.mark_all_as_read'))
    } catch (error: unknown) {
      console.error('Error marking all as read:', error)
      message.error(t('error.mark_all_as_read'))
    }
  }, [message, t])

  const handleDeleteNotification = useCallback(
    async (notificationId: string) => {
      try {
        await notificationService.deleteNotification(notificationId)
        setNotifications((prevNotifications) =>
          prevNotifications.filter((n) => n.id !== notificationId),
        )
        setTotal((prev) => Math.max(0, prev - 1))
        message.success(t('success.delete'))
      } catch (error: unknown) {
        console.error('Error deleting notification:', error)
        message.error(t('error.delete'))
      }
    },
    [message, t],
  )

  const handleDeleteAllNotifications = useCallback(async () => {
    try {
      await notificationService.deleteAllNotifications()
      setNotifications([])
      setTotal(0)
      message.success(t('success.delete_all'))
    } catch (error: unknown) {
      console.error('Error deleting all notifications:', error)
      message.error(t('error.delete_all'))
    }
  }, [message, t])

  const handleNotificationClick = useCallback(
    (notification: Notification) => {
      if (!notification.read) {
        void handleMarkAsRead(notification.id)
      }

      if (notification.link) {
        router.push(notification.link)
      }
    },
    [handleMarkAsRead, router],
  )

  const handlePaginationChange = useCallback((nextPage: number, nextPageSize: number) => {
    startTransition(() => {
      setPage(nextPage)
      setPageSize(nextPageSize)
    })
  }, [])

  const listLocale = useMemo(
    () => ({ emptyText: <Empty description={t('no_notifications')} /> }),
    [t],
  )

  const renderItem = useCallback(
    (notification: Notification) => (
      <NotificationCard
        notification={notification}
        onDelete={handleDeleteNotification}
        onMarkAsRead={handleMarkAsRead}
        onNotificationClick={handleNotificationClick}
      />
    ),
    [handleDeleteNotification, handleMarkAsRead, handleNotificationClick],
  )

  const isMarkAllDisabled = notifications.length === 0 || notifications.every((n) => n.read)

  return (
    <div className={styles.notificationsPage}>
      <div className={styles.notificationsHeader}>
        <Title level={2}>{t('title_page')}</Title>
        <div className={styles.actions}>
          <Button icon={CHECK_ICON} onClick={handleMarkAllAsRead} disabled={isMarkAllDisabled}>
            {t('mark_all_as_read')}
          </Button>
          <Popconfirm
            title={t('delete_all_confirm_title')}
            onConfirm={handleDeleteAllNotifications}
            okText={t('yes')}
            cancelText={t('no')}
          >
            <Button danger icon={DELETE_ICON} disabled={notifications.length === 0}>
              {t('delete_all')}
            </Button>
          </Popconfirm>
        </div>
      </div>

      <List
        loading={loading}
        dataSource={notifications}
        locale={listLocale}
        renderItem={renderItem}
      />

      {total > 0 ? (
        <div className={styles.paginationWrapper}>
          <Pagination
            current={page}
            pageSize={pageSize}
            total={total}
            onChange={handlePaginationChange}
            showSizeChanger
            showQuickJumper
          />
        </div>
      ) : null}
    </div>
  )
}

export default NotificationsPage

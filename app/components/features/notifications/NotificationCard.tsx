'use client'

import React, { memo } from 'react'

import {
  BellOutlined,
  CommentOutlined,
  DeleteOutlined,
  FileOutlined,
  ReadOutlined,
  ShoppingOutlined,
} from '@ant-design/icons'
import { Avatar, Button, Popconfirm, Tag, Typography } from 'antd'
import { useLocale, useTranslations } from 'next-intl'

import { timeUtils } from '@/app/lib/utils'

import type { Notification } from '@/app/lib/services/notificationService'

import styles from './NotificationCard.module.scss'

const { Title, Text } = Typography

const DEFAULT_BELL_ICON = <BellOutlined />
const DELETE_ICON = <DeleteOutlined />

const NOTIFICATION_TYPE_CONFIG = {
  COMMENT: {
    icon: <CommentOutlined />,
    labelKey: 'type.COMMENT',
    className: styles.typeComment,
  },
  SYSTEM: {
    icon: DEFAULT_BELL_ICON,
    labelKey: 'type.SYSTEM',
    className: styles.typeSystem,
  },
  NEW_PATTERN: {
    icon: <FileOutlined />,
    labelKey: 'type.NEW_PATTERN',
    className: styles.typeContent,
  },
  NEW_PRODUCT: {
    icon: <ShoppingOutlined />,
    labelKey: 'type.NEW_PRODUCT',
    className: styles.typeContent,
  },
  NEW_BLOG: {
    icon: <ReadOutlined />,
    labelKey: 'type.NEW_BLOG',
    className: styles.typeContent,
  },
} as const

type KnownNotificationType = keyof typeof NOTIFICATION_TYPE_CONFIG

function isKnownNotificationType(type: string): type is KnownNotificationType {
  return type in NOTIFICATION_TYPE_CONFIG
}

interface NotificationCardProps {
  notification: Notification
  onDelete: (id: string) => void
  onMarkAsRead: (id: string) => void
  onNotificationClick: (notification: Notification) => void
}

const NotificationCard = ({
  notification,
  onDelete,
  onMarkAsRead,
  onNotificationClick,
}: NotificationCardProps) => {
  const t = useTranslations('Notification')
  const locale = useLocale()

  const typeConfig = isKnownNotificationType(notification.notificationType)
    ? NOTIFICATION_TYPE_CONFIG[notification.notificationType]
    : null

  return (
    <div className={`${styles.notificationItem} ${!notification.read ? styles.unread : ''}`.trim()}>
      <div className={styles.notificationHeader}>
        <div className={styles.notificationInfo}>
          <div className={styles.avatarContainer}>
            <Avatar size={40} src={notification.senderImageUrl} className={styles.userAvatar}>
              {notification.senderName ? notification.senderName.charAt(0).toUpperCase() : '?'}
            </Avatar>
            <div className={styles.notificationBadge}>{typeConfig?.icon ?? DEFAULT_BELL_ICON}</div>
          </div>
          <Tag className={`${styles.notificationType} ${typeConfig?.className ?? ''}`.trim()}>
            {t(typeConfig?.labelKey ?? 'type.OTHER')}
          </Tag>
        </div>
        <Popconfirm
          title={t('delete_confirm_title')}
          onConfirm={() => onDelete(notification.id)}
          okText={t('yes')}
          cancelText={t('no')}
        >
          <Button
            size="small"
            type="text"
            danger
            icon={DELETE_ICON}
            onClick={(e) => e.stopPropagation()}
          />
        </Popconfirm>
      </div>

      <div className={styles.notificationContent} onClick={() => onNotificationClick(notification)}>
        <Title level={5}>{notification.title}</Title>
        <Text>{notification.message}</Text>
      </div>

      <div className={styles.notificationFooter}>
        <Text type="secondary">{timeUtils.timeAgo(notification.createdAt, locale)}</Text>
        {!notification.read ? (
          <Button
            type="link"
            size="small"
            onClick={(e) => {
              e.stopPropagation()
              onMarkAsRead(notification.id)
            }}
          >
            {t('mark_as_read')}
          </Button>
        ) : null}
      </div>
    </div>
  )
}

export default memo(NotificationCard)

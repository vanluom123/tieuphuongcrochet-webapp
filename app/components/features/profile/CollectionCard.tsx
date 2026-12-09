'use client'

import React from 'react'

import { DeleteOutlined, EditOutlined, FolderOutlined } from '@ant-design/icons'
import { Card, Flex, Tooltip, Typography } from 'antd'
import { useTranslations } from 'next-intl'

import CustomNextImage from '@/app/components/ui/aspect-image/AspectImage'

import type { Collection } from '@/app/lib/types'

import styles from './CollectionCard.module.scss'

const { Title, Text } = Typography

interface CollectionCardProps {
  collection: Collection
  onViewDetail?: () => void
  onDelete?: () => void
  onEdit?: () => void
  isShowActions?: boolean
}

const CollectionCard = ({
  collection,
  onViewDetail,
  onDelete,
  onEdit,
  isShowActions = false,
}: CollectionCardProps) => {
  const t = useTranslations('Profile')
  const { name, description, totalPatterns, avatar } = collection

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onEdit) {
      onEdit()
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onDelete) {
      onDelete()
    }
  }

  return (
    <Card
      hoverable
      className={styles.collectionCard}
      onClick={onViewDetail}
      cover={
        avatar ? (
          <CustomNextImage src={avatar} alt={name} className={styles.collectionThumbnail} />
        ) : (
          <div className={styles.collectionPlaceholder}>
            <FolderOutlined />
          </div>
        )
      }
      actions={
        isShowActions
          ? [
              <Tooltip key="edit-tooltip" color="#fc8282" title="edit">
                <span key="edit" onClick={handleEdit}>
                  <EditOutlined style={{ fontSize: 18 }} />
                </span>
              </Tooltip>,
              <Tooltip key="delete-tooltip" color="#fc8282" title="delete">
                <span key="delete" onClick={handleDelete}>
                  <DeleteOutlined style={{ fontSize: 18 }} />
                </span>
              </Tooltip>,
            ]
          : []
      }
    >
      <Flex vertical gap={8}>
        <Title level={5} ellipsis={{ rows: 1 }} className={styles.collectionName}>
          {name}
        </Title>

        {description && (
          <Text
            type="secondary"
            ellipsis={{ tooltip: true }}
            className={styles.collectionDescription}
          >
            {description}
          </Text>
        )}

        <Text className={styles.collectionCount}>
          {t('collections.itemCount')} ({totalPatterns})
        </Text>
      </Flex>
    </Card>
  )
}

export default CollectionCard

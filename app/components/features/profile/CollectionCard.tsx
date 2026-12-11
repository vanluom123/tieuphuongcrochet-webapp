'use client'

import React, { memo, useCallback } from 'react'

import { DeleteOutlined, EditOutlined, FolderOutlined } from '@ant-design/icons'
import { Card, Flex, Tooltip, Typography } from 'antd'
import { useTranslations } from 'next-intl'

import CustomNextImage from '@/app/components/ui/aspect-image/AspectImage'

import type { Collection } from '@/app/lib/types'

import styles from './CollectionCard.module.scss'

const { Title, Text } = Typography

const EMPTY_ACTIONS: React.ReactNode[] = []
const PLACEHOLDER_COVER = (
  <div className={styles.collectionPlaceholder}>
    <FolderOutlined />
  </div>
)
const EDIT_ICON = <EditOutlined style={{ fontSize: 18 }} />
const DELETE_ICON = <DeleteOutlined style={{ fontSize: 18 }} />
const TITLE_ELLIPSIS = { rows: 1 } as const
const DESCRIPTION_ELLIPSIS = { tooltip: true } as const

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

  const handleEdit = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onEdit?.()
    },
    [onEdit],
  )

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onDelete?.()
    },
    [onDelete],
  )

  return (
    <Card
      hoverable
      className={styles.collectionCard}
      onClick={onViewDetail}
      cover={
        avatar ? (
          <CustomNextImage src={avatar} alt={name} className={styles.collectionThumbnail} />
        ) : (
          PLACEHOLDER_COVER
        )
      }
      actions={
        isShowActions
          ? [
              <Tooltip key="edit-tooltip" color="#fc8282" title="edit">
                <span key="edit" onClick={handleEdit}>
                  {EDIT_ICON}
                </span>
              </Tooltip>,
              <Tooltip key="delete-tooltip" color="#fc8282" title="delete">
                <span key="delete" onClick={handleDelete}>
                  {DELETE_ICON}
                </span>
              </Tooltip>,
            ]
          : EMPTY_ACTIONS
      }
    >
      <Flex vertical gap={8}>
        <Title level={5} ellipsis={TITLE_ELLIPSIS} className={styles.collectionName}>
          {name}
        </Title>

        {description ? (
          <Text
            type="secondary"
            ellipsis={DESCRIPTION_ELLIPSIS}
            className={styles.collectionDescription}
          >
            {description}
          </Text>
        ) : null}

        <Text className={styles.collectionCount}>
          {t('collections.itemCount')} ({totalPatterns})
        </Text>
      </Flex>
    </Card>
  )
}

export default memo(CollectionCard)

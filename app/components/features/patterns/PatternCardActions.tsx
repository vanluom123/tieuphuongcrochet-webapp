'use client'

import React, { memo } from 'react'
import Image from 'next/image'

import { DeleteFilled, EditFilled } from '@ant-design/icons'
import { Button, Flex, Tooltip } from 'antd'
import { useTranslations } from 'next-intl'

import primaryBookmark from '@/public/primary-bookmark.png'
import whiteBookmark from '@/public/white-bookmark.png'

import styles from './PatternCard.module.scss'

const EDIT_ICON = <EditFilled />
const DELETE_ICON = <DeleteFilled />

interface PatternCardActionsProps {
  patternId: string
  hasCreator: boolean
  isAuthenticated: boolean
  isInCollection: boolean
  isBookmarkLoading: boolean
  isShowActions: boolean
  onToggleBookmark: (patternId: string) => void
  onEdit?: () => void
  onDelete?: () => void
}

const PatternCardActions = ({
  patternId,
  hasCreator,
  isAuthenticated,
  isInCollection,
  isBookmarkLoading,
  isShowActions,
  onToggleBookmark,
  onEdit,
  onDelete,
}: PatternCardActionsProps) => {
  const t = useTranslations('FreePattern')
  const profileT = useTranslations('Profile')

  const bookmarkTitle = !isAuthenticated
    ? t('login_to_save')
    : isInCollection
      ? t('remove_from_collection')
      : t('save')

  return (
    <Flex className={styles.actionButtons} vertical>
      {hasCreator ? (
        <Tooltip title={bookmarkTitle}>
          <Button
            type="text"
            loading={isBookmarkLoading}
            disabled={isBookmarkLoading}
            onClick={(e) => {
              e.stopPropagation()
              onToggleBookmark(patternId)
            }}
            className={styles.actionButton}
          >
            <Image
              width={20}
              height={20}
              src={isInCollection ? primaryBookmark : whiteBookmark}
              alt="bookmark"
              key={`bookmark-${patternId}-${isInCollection ? 'filled' : 'empty'}`}
            />
          </Button>
        </Tooltip>
      ) : null}

      {isShowActions ? (
        <>
          <Tooltip title={profileT('patterns.edit')}>
            <Button
              type="text"
              icon={EDIT_ICON}
              onClick={(e) => {
                e.stopPropagation()
                onEdit?.()
              }}
              className={styles.actionButton}
            />
          </Tooltip>
          <Tooltip title={profileT('patterns.delete')}>
            <Button
              type="text"
              icon={DELETE_ICON}
              onClick={(e) => {
                e.stopPropagation()
                onDelete?.()
              }}
              className={styles.actionButton}
            />
          </Tooltip>
        </>
      ) : null}
    </Flex>
  )
}

export default memo(PatternCardActions)

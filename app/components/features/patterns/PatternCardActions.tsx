'use client'

import React, { memo } from 'react'
import Image from 'next/image'

import { DeleteFilled, EditFilled } from '@ant-design/icons'
import { Button, Flex } from 'antd'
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

  const bookmarkLabel = !isAuthenticated
    ? t('login_to_save')
    : isInCollection
      ? t('remove_from_collection')
      : t('save')

  return (
    <Flex className={styles.actionButtons} vertical>
      {hasCreator ? (
        <Button
          type="text"
          loading={isBookmarkLoading}
          disabled={isBookmarkLoading}
          aria-label={bookmarkLabel}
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
      ) : null}

      {isShowActions ? (
        <>
          <Button
            type="text"
            icon={EDIT_ICON}
            aria-label={profileT('patterns.edit')}
            onClick={(e) => {
              e.stopPropagation()
              onEdit?.()
            }}
            className={styles.actionButton}
          />
          <Button
            type="text"
            icon={DELETE_ICON}
            aria-label={profileT('patterns.delete')}
            onClick={(e) => {
              e.stopPropagation()
              onDelete?.()
            }}
            className={styles.actionButton}
          />
        </>
      ) : null}
    </Flex>
  )
}

export default memo(PatternCardActions)

'use client'

import React, { memo, useCallback } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'

import { EyeOutlined, HeartFilled, HeartOutlined, UserOutlined } from '@ant-design/icons'
import { Avatar, Button, Card, Flex, Skeleton, Tag, Tooltip } from 'antd'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import CustomNextImage from '@/app/components/ui/aspect-image/AspectImage'
import { ROUTE_PATH, TRANSLATION_STATUS } from '@/app/lib/constants'
import { getStatusColor } from '@/app/lib/utils'

import PatternCardActions from './PatternCardActions'
import { getIconTag } from './TranslationStatusTag'
import { usePatternCardActions } from './usePatternCardActions'

import type { Pattern } from '@/app/lib/types'

import styles from './PatternCard.module.scss'

const CollectionPopup = dynamic(
  () => import('@/app/components/features/collections/SaveToCollectionModal'),
  { ssr: false },
)

const { Meta } = Card

const DEFAULT_PATTERN: Pattern = { name: '', author: '', src: '' }
const CARD_STYLES = {
  body: {
    overflow: 'hidden',
  },
} as const
const USER_ICON = <UserOutlined />
const HEART_FILLED_ICON = <HeartFilled className={styles.heartFilled} />
const HEART_OUTLINED_ICON = <HeartOutlined className={styles.heartOutlined} />
const EYE_ICON = <EyeOutlined className={styles.statIcon} />

const stopPropagation = (e: React.MouseEvent): void => {
  e.stopPropagation()
}

interface FreePatternCardProps {
  width?: string | number
  pattern: Pattern
  onReadDetail?: () => void
  loading?: boolean
  isShowActions?: boolean
  onDelete?: () => void
  onEdit?: () => void
  onUnbookmark?: () => void
}

const FreePatternCard = ({
  pattern = DEFAULT_PATTERN,
  width,
  onReadDetail,
  loading,
  isShowActions = false,
  onDelete,
  onEdit,
  onUnbookmark,
}: FreePatternCardProps) => {
  const {
    name,
    src,
    status,
    username,
    userAvatar,
    userId,
    id,
    in_collection,
    likeCount: initialLikeCount,
    is_liked: initialIsLiked,
    viewCount,
  } = pattern
  const t = useTranslations('FreePattern')
  const { data: session } = useSession()

  const {
    isLoading,
    isInCollection,
    showCollectionPopup,
    isLiked,
    likeCount,
    likeLoading,
    closeCollectionPopup,
    handleToggleBookmark,
    handleSaveSuccess,
    handleToggleLike,
  } = usePatternCardActions({
    id,
    inCollectionProp: in_collection,
    initialIsLiked,
    initialLikeCount,
    onUnbookmark,
  })

  const patternId = id?.toString() || ''
  const likeTooltip = !session?.user ? t('login_to_like') : isLiked ? t('unlike') : t('like')

  const handleBookmarkClick = useCallback(
    (targetId: string) => {
      void handleToggleBookmark(targetId)
    },
    [handleToggleBookmark],
  )

  const handleTitleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        onReadDetail?.()
      }
    },
    [onReadDetail],
  )

  return (
    <>
      <Card
        loading={loading}
        hoverable
        className={`${styles.freePatternCard} card-item`}
        style={{ width: width || '100%' }}
        styles={CARD_STYLES}
        cover={
          src && loading ? (
            <Skeleton.Image active />
          ) : (
            <div className={styles.cardCoverCustom}>
              <div className={styles.markDark} />
              <PatternCardActions
                patternId={patternId}
                hasCreator={Boolean(userId)}
                isAuthenticated={Boolean(session?.user)}
                isInCollection={isInCollection}
                isBookmarkLoading={isLoading}
                isShowActions={isShowActions}
                onToggleBookmark={handleBookmarkClick}
                onEdit={onEdit}
                onDelete={onDelete}
              />
              <CustomNextImage src={src} alt={name} />
            </div>
          )
        }
        onClick={onReadDetail}
      >
        <Skeleton loading={!name} active>
          {name ? (
            <Meta
              title={
                <span
                  role="button"
                  tabIndex={0}
                  className="card-title"
                  onClick={onReadDetail}
                  onKeyDown={handleTitleKeyDown}
                >
                  {status && status !== TRANSLATION_STATUS.NONE ? (
                    <Tag
                      className={styles.statusTag}
                      color={getStatusColor(status)}
                      icon={getIconTag(status)}
                    />
                  ) : null}
                  {name}
                </span>
              }
              description={
                <Flex justify="space-between" align="center">
                  <div className={styles.creator}>
                    {userAvatar ? <Avatar size={20} src={userAvatar} /> : USER_ICON}
                    <Link
                      href={`${ROUTE_PATH.PROFILE}/${userId}`}
                      onClick={stopPropagation}
                      className={styles.creatorLink}
                    >
                      &nbsp;{username}
                    </Link>
                  </div>
                  <Flex align="center" gap={16} onClick={stopPropagation}>
                    <Flex align="center" gap={2}>
                      <Tooltip title={likeTooltip}>
                        <Button
                          type="text"
                          size="small"
                          loading={likeLoading}
                          disabled={likeLoading}
                          onClick={(e) => void handleToggleLike(e)}
                          icon={isLiked ? HEART_FILLED_ICON : HEART_OUTLINED_ICON}
                        />
                      </Tooltip>
                      {likeCount > 0 ? <span className={styles.statText}>{likeCount}</span> : null}
                    </Flex>
                    <Flex align="center" gap={2}>
                      {EYE_ICON}
                      {(viewCount || 0) > 0 ? (
                        <span className={styles.statText}>{viewCount}</span>
                      ) : null}
                    </Flex>
                  </Flex>
                </Flex>
              }
            />
          ) : null}
        </Skeleton>
      </Card>

      {showCollectionPopup ? (
        <CollectionPopup
          isOpen
          onClose={closeCollectionPopup}
          patternId={patternId}
          patternName={name}
          onSuccess={handleSaveSuccess}
        />
      ) : null}
    </>
  )
}

export default memo(FreePatternCard)

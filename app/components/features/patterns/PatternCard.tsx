'use client'

import React from 'react'
import Link from 'next/link'

import { EyeOutlined, HeartFilled, HeartOutlined, UserOutlined } from '@ant-design/icons'
import { Avatar, Button, Card, Flex, Skeleton, Tag, Tooltip } from 'antd'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import CollectionPopup from '@/app/components/features/collections/SaveToCollectionModal'
import CustomNextImage from '@/app/components/ui/aspect-image/AspectImage'
import { ROUTE_PATH, TRANSLATION_STATUS } from '@/app/lib/constants'
import { getStatusColor } from '@/app/lib/utils'

import PatternCardActions from './PatternCardActions'
import { getIconTag } from './TranslationStatusTag'
import { usePatternCardActions } from './usePatternCardActions'

import type { Pattern } from '@/app/lib/types'

import styles from './PatternCard.module.scss'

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
  pattern = { name: '', author: '', src: '' },
  width,
  onReadDetail,
  loading,
  isShowActions = false,
  onDelete,
  onEdit,
  onUnbookmark,
}: FreePatternCardProps) => {
  const { Meta } = Card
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

  return (
    <>
      <Card
        loading={loading}
        hoverable
        className={`${styles.freePatternCard} card-item`}
        style={{ width: width || '100%' }}
        styles={{
          body: {
            overflow: 'hidden',
          },
        }}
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
                onToggleBookmark={(targetId) => void handleToggleBookmark(targetId)}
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
          {name && (
            <Meta
              title={
                <span
                  role="button"
                  tabIndex={0}
                  className="card-title"
                  onClick={onReadDetail}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      onReadDetail?.()
                    }
                  }}
                >
                  {status && status !== TRANSLATION_STATUS.NONE && (
                    <Tag
                      className={styles.statusTag}
                      color={getStatusColor(status)}
                      icon={getIconTag(status)}
                    />
                  )}
                  {name}
                </span>
              }
              description={
                <Flex justify="space-between" align="center">
                  <div className={styles.creator}>
                    {userAvatar ? <Avatar size={20} src={userAvatar} /> : <UserOutlined />}
                    <Link
                      href={`${ROUTE_PATH.PROFILE}/${userId}`}
                      onClick={(e) => e.stopPropagation()}
                      className={styles.creatorLink}
                    >
                      &nbsp;{username}
                    </Link>
                  </div>
                  <Flex align="center" gap={16} onClick={(e) => e.stopPropagation()}>
                    <Flex align="center" gap={2}>
                      <Tooltip title={likeTooltip}>
                        <Button
                          type="text"
                          size="small"
                          loading={likeLoading}
                          disabled={likeLoading}
                          onClick={(e) => void handleToggleLike(e)}
                          icon={
                            isLiked ? (
                              <HeartFilled className={styles.heartFilled} />
                            ) : (
                              <HeartOutlined className={styles.heartOutlined} />
                            )
                          }
                        />
                      </Tooltip>
                      {likeCount > 0 && <span className={styles.statText}>{likeCount}</span>}
                    </Flex>
                    <Flex align="center" gap={2}>
                      <EyeOutlined className={styles.statIcon} />
                      {(viewCount || 0) > 0 && <span className={styles.statText}>{viewCount}</span>}
                    </Flex>
                  </Flex>
                </Flex>
              }
            />
          )}
        </Skeleton>
      </Card>

      <CollectionPopup
        isOpen={showCollectionPopup}
        onClose={closeCollectionPopup}
        patternId={patternId}
        patternName={name}
        onSuccess={handleSaveSuccess}
      />
    </>
  )
}

export default FreePatternCard

'use client'

import React from 'react'
import Image from 'next/image'

import { HeartFilled, HeartOutlined } from '@ant-design/icons'
import { FloatButton, Tooltip } from 'antd'
import { useTranslations } from 'next-intl'

import bookmark from '@/public/bookmark.png'
import primaryBookmark from '@/public/primary-bookmark.png'

interface PatternFloatingActionsProps {
  patternId: string
  isAuthenticated: boolean
  isLiked: boolean
  likeCount: number
  likeLoading: boolean
  isInCollection: boolean
  isBookmarkLoading: boolean
  onToggleLike: () => void
  onToggleBookmark: (patternId: string) => void
}

const FloatSpinner = ({ className }: { className: string }) => (
  <span
    className={className}
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 20,
      height: 20,
    }}
  >
    <svg width="20" height="20" viewBox="0 0 50 50">
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke="#999"
        strokeWidth="5"
        strokeDasharray="31.415, 31.415"
        transform="rotate(72.0001 25 25)"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 25 25"
          to="360 25 25"
          dur="1s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  </span>
)

const PatternFloatingActions = ({
  patternId,
  isAuthenticated,
  isLiked,
  likeCount,
  likeLoading,
  isInCollection,
  isBookmarkLoading,
  onToggleLike,
  onToggleBookmark,
}: PatternFloatingActionsProps) => {
  const t = useTranslations('FreePattern')

  const likeTooltip = !isAuthenticated ? t('login_to_like') : isLiked ? t('unlike') : t('like')

  return (
    <>
      <Tooltip title={likeTooltip}>
        <FloatButton
          shape="circle"
          className="custom-like-button"
          onClick={onToggleLike}
          badge={{ count: likeCount }}
          icon={
            likeLoading ? (
              <FloatSpinner className="like-loading-spinner" />
            ) : isLiked ? (
              <HeartFilled style={{ color: '#ff4d4f' }} />
            ) : (
              <HeartOutlined />
            )
          }
          style={{ zIndex: 10 }}
        />
      </Tooltip>

      <Tooltip title={isInCollection ? t('remove_from_collection') : t('save')}>
        <FloatButton
          shape="circle"
          className="custom-bookmark-button"
          onClick={() => onToggleBookmark(patternId)}
          icon={
            isBookmarkLoading ? (
              <FloatSpinner className="bookmark-loading-spinner" />
            ) : (
              <Image
                width={20}
                height={20}
                src={isInCollection ? primaryBookmark : bookmark}
                alt="bookmark"
                priority
              />
            )
          }
          style={{ zIndex: 10 }}
        />
      </Tooltip>
    </>
  )
}

export default PatternFloatingActions

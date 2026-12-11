'use client'

import { memo, useCallback } from 'react'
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

const FLOAT_BUTTON_STYLE = { zIndex: 10 } as const

const SPINNER_WRAPPER_STYLE = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 20,
  height: 20,
} as const

const FloatSpinner = ({ className }: { className: string }) => (
  <span className={className} style={SPINNER_WRAPPER_STYLE}>
    <svg width="20" height="20" viewBox="0 0 50 50">
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke="#999"
        strokeWidth="5"
        strokeDasharray="31.4, 31.4"
        transform="rotate(72 25 25)"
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

const LIKE_SPINNER = <FloatSpinner className="like-loading-spinner" />
const BOOKMARK_SPINNER = <FloatSpinner className="bookmark-loading-spinner" />
const HEART_FILLED_ICON = <HeartFilled style={{ color: '#ff4d4f' }} />
const HEART_OUTLINED_ICON = <HeartOutlined />
const BOOKMARK_SAVED_ICON = (
  <Image width={20} height={20} src={primaryBookmark} alt="bookmark" priority />
)
const BOOKMARK_DEFAULT_ICON = (
  <Image width={20} height={20} src={bookmark} alt="bookmark" priority />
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

  const handleBookmarkClick = useCallback(() => {
    onToggleBookmark(patternId)
  }, [onToggleBookmark, patternId])

  return (
    <>
      <Tooltip title={likeTooltip}>
        <FloatButton
          shape="circle"
          className="custom-like-button"
          onClick={onToggleLike}
          badge={{ count: likeCount }}
          icon={likeLoading ? LIKE_SPINNER : isLiked ? HEART_FILLED_ICON : HEART_OUTLINED_ICON}
          style={FLOAT_BUTTON_STYLE}
        />
      </Tooltip>

      <Tooltip title={isInCollection ? t('remove_from_collection') : t('save')}>
        <FloatButton
          shape="circle"
          className="custom-bookmark-button"
          onClick={handleBookmarkClick}
          icon={
            isBookmarkLoading
              ? BOOKMARK_SPINNER
              : isInCollection
                ? BOOKMARK_SAVED_ICON
                : BOOKMARK_DEFAULT_ICON
          }
          style={FLOAT_BUTTON_STYLE}
        />
      </Tooltip>
    </>
  )
}

export default memo(PatternFloatingActions)

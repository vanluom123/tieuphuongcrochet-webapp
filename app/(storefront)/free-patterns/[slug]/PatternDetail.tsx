'use client'

import { useCallback } from 'react'
import dynamic from 'next/dynamic'

import { Divider, Flex } from 'antd'
import { useTranslations } from 'next-intl'

import { ReportView } from '@/app/components/features/analytics/ReportView'
import IntroductionCard from '@/app/components/features/catalog/DetailIntroCard'
import CommentSection from '@/app/components/features/comments/CommentSection'
import ViewDetailWrapper from '@/app/components/ui/detail-shell'

import PatternFloatingActions from './PatternFloatingActions'
import { usePatternDetailActions } from './usePatternDetailActions'

import type { Pattern } from '@/app/lib/types'

const ViewImagesList = dynamic(() => import('@/app/components/ui/image-gallery'), { ssr: false })
const CollectionPopup = dynamic(
  () => import('@/app/components/features/collections/SaveToCollectionModal'),
  { ssr: false },
)

const PatternDetail = ({ pattern }: { pattern: Pattern }) => {
  const t = useTranslations('FreePattern')
  const {
    isAuthenticated,
    isLoading,
    isInCollection,
    showCollectionPopup,
    isLiked,
    likeCount,
    likeLoading,
    viewCount,
    handleViewCountReceived,
    handleToggleBookmark,
    handleSaveSuccess,
    handleToggleLike,
    closeCollectionPopup,
  } = usePatternDetailActions(pattern)

  const patternId = pattern?.id?.toString() || ''

  const onToggleLike = useCallback(() => {
    void handleToggleLike()
  }, [handleToggleLike])

  const onToggleBookmark = useCallback(
    (id: string) => {
      void handleToggleBookmark(id)
    },
    [handleToggleBookmark],
  )

  return (
    <ViewDetailWrapper isShowAlert alertMessage={t('note')} alertType="warning">
      {pattern?.id ? (
        <ReportView
          id={pattern.id.toString()}
          type="FREE_PATTERN"
          onViewCountReceived={handleViewCountReceived}
        />
      ) : null}

      <div className="pattern-header">
        <Flex vertical gap="small">
          <IntroductionCard
            isPreviewAvatar
            data={pattern}
            isShowThumbnail
            viewCount={viewCount}
            likeCount={likeCount}
          />
        </Flex>
      </div>

      <Divider />

      <ViewImagesList
        isPattern
        name="free-patterns"
        contentTitle={t('detail')}
        content={pattern?.content}
        images={pattern?.files}
      />

      <PatternFloatingActions
        patternId={patternId}
        isAuthenticated={isAuthenticated}
        isLiked={isLiked}
        likeCount={likeCount}
        likeLoading={likeLoading}
        isInCollection={isInCollection}
        isBookmarkLoading={isLoading}
        onToggleLike={onToggleLike}
        onToggleBookmark={onToggleBookmark}
      />

      <CommentSection id={patternId} type="free-pattern" />

      {showCollectionPopup ? (
        <CollectionPopup
          isOpen={showCollectionPopup}
          onClose={closeCollectionPopup}
          patternId={patternId}
          patternName={pattern?.name}
          onSuccess={handleSaveSuccess}
        />
      ) : null}
    </ViewDetailWrapper>
  )
}

export default PatternDetail

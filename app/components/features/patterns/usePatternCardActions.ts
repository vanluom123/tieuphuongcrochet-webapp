'use client'

import { useCallback, useState } from 'react'
import type React from 'react'

import { useRequireAuth } from '@/app/hooks/useRequireAuth'
import { removePatternFromCollection } from '@/app/lib/services/collectionService'
import { toggleLike } from '@/app/lib/services/interactionService'

interface UsePatternCardActionsOptions {
  id?: string | number
  inCollectionProp?: boolean
  initialIsLiked?: boolean
  initialLikeCount?: number
  onUnbookmark?: () => void
}

export interface UsePatternCardActionsResult {
  isLoading: boolean
  isInCollection: boolean
  showCollectionPopup: boolean
  isLiked: boolean
  likeCount: number
  likeLoading: boolean
  openCollectionPopup: () => void
  closeCollectionPopup: () => void
  handleToggleBookmark: (patternId: string) => Promise<void>
  handleSaveSuccess: () => void
  handleToggleLike: (e: React.MouseEvent) => Promise<void>
}

export const usePatternCardActions = ({
  id,
  inCollectionProp,
  initialIsLiked,
  initialLikeCount,
  onUnbookmark,
}: UsePatternCardActionsOptions): UsePatternCardActionsResult => {
  const { requireAuth } = useRequireAuth()

  const serverInCollection = Boolean(inCollectionProp)
  const serverIsLiked = Boolean(initialIsLiked)
  const serverLikeCount = initialLikeCount ?? 0

  const [isLoading, setIsLoading] = useState(false)
  const [showCollectionPopup, setShowCollectionPopup] = useState(false)
  const [likeLoading, setLikeLoading] = useState(false)

  const [collectionOverride, setCollectionOverride] = useState<{
    syncedProp: boolean
    value: boolean
  } | null>(null)

  const [likeOverride, setLikeOverride] = useState<{
    syncedLiked: boolean
    syncedCount: number
    isLiked: boolean
    count: number
  } | null>(null)

  const isInCollection =
    collectionOverride?.syncedProp === serverInCollection
      ? collectionOverride.value
      : serverInCollection

  const isLiked =
    likeOverride?.syncedLiked === serverIsLiked && likeOverride?.syncedCount === serverLikeCount
      ? likeOverride.isLiked
      : serverIsLiked

  const likeCount =
    likeOverride?.syncedLiked === serverIsLiked && likeOverride?.syncedCount === serverLikeCount
      ? likeOverride.count
      : serverLikeCount

  const openCollectionPopup = useCallback(() => {
    setShowCollectionPopup(true)
  }, [])

  const closeCollectionPopup = useCallback(() => {
    setShowCollectionPopup(false)
  }, [])

  const handleToggleBookmark = useCallback(
    async (patternId: string) => {
      if (!patternId || !requireAuth('save_pattern')) {
        return
      }

      if (!isInCollection) {
        setShowCollectionPopup(true)
        return
      }

      setIsLoading(true)
      try {
        await removePatternFromCollection(patternId)
        setCollectionOverride({ syncedProp: serverInCollection, value: false })
        onUnbookmark?.()
      } catch (error: unknown) {
        console.error('Error removing from collection:', error)
      } finally {
        setIsLoading(false)
      }
    },
    [requireAuth, isInCollection, serverInCollection, onUnbookmark],
  )

  const handleSaveSuccess = useCallback(() => {
    setCollectionOverride({ syncedProp: serverInCollection, value: true })
  }, [serverInCollection])

  const handleToggleLike = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation()

      if (!requireAuth('like')) {
        return
      }

      const patternId = id?.toString() || ''
      if (!patternId) return

      setLikeLoading(true)

      const wasLiked = isLiked
      const wasCount = likeCount
      const optimisticIsLiked = !wasLiked
      const optimisticCount = optimisticIsLiked ? wasCount + 1 : wasCount - 1

      setLikeOverride({
        syncedLiked: serverIsLiked,
        syncedCount: serverLikeCount,
        isLiked: optimisticIsLiked,
        count: optimisticCount,
      })

      try {
        const newIsLiked = await toggleLike(patternId, 'FREE_PATTERN')
        if (newIsLiked !== optimisticIsLiked) {
          setLikeOverride({
            syncedLiked: serverIsLiked,
            syncedCount: serverLikeCount,
            isLiked: newIsLiked,
            count: wasCount,
          })
        }
      } catch (error: unknown) {
        setLikeOverride({
          syncedLiked: serverIsLiked,
          syncedCount: serverLikeCount,
          isLiked: wasLiked,
          count: wasCount,
        })
        console.error('Error toggling like:', error)
      } finally {
        setLikeLoading(false)
      }
    },
    [requireAuth, id, isLiked, likeCount, serverIsLiked, serverLikeCount],
  )

  return {
    isLoading,
    isInCollection,
    showCollectionPopup,
    isLiked,
    likeCount,
    likeLoading,
    openCollectionPopup,
    closeCollectionPopup,
    handleToggleBookmark,
    handleSaveSuccess,
    handleToggleLike,
  }
}

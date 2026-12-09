'use client'

import { useCallback, useEffect, useState } from 'react'

import { useSession } from 'next-auth/react'

import { useRequireAuth } from '@/app/hooks/useRequireAuth'
import { removePatternFromCollection } from '@/app/lib/services/collectionService'
import { checkIsPatternLiked, existInCollection } from '@/app/lib/services/freePatternService'
import { toggleLike } from '@/app/lib/services/interactionService'

import type { Pattern } from '@/app/lib/types'

export interface UsePatternDetailActionsResult {
  isAuthenticated: boolean
  isLoading: boolean
  isInCollection: boolean
  showCollectionPopup: boolean
  isLiked: boolean
  likeCount: number
  likeLoading: boolean
  viewCount: number
  handleViewCounted: () => void
  handleToggleBookmark: (patternId: string) => Promise<void>
  handleSaveSuccess: () => void
  handleToggleLike: () => Promise<void>
  closeCollectionPopup: () => void
}

export const usePatternDetailActions = (pattern: Pattern): UsePatternDetailActionsResult => {
  const { data: session } = useSession()
  const { requireAuth } = useRequireAuth()

  const [isLoading, setIsLoading] = useState(false)
  const [isInCollection, setIsInCollection] = useState(pattern?.in_collection || false)
  const [showCollectionPopup, setShowCollectionPopup] = useState(false)

  const [isLiked, setIsLiked] = useState(pattern?.is_liked || false)
  const [likeCount, setLikeCount] = useState(pattern?.likeCount || 0)
  const [likeLoading, setLikeLoading] = useState(false)
  const [viewDeltaState, setViewDeltaState] = useState<{
    patternId?: string | number
    delta: number
  }>({ patternId: pattern?.id, delta: 0 })

  const viewCountDelta = viewDeltaState.patternId === pattern?.id ? viewDeltaState.delta : 0
  const viewCount = (pattern?.viewCount ?? 0) + viewCountDelta

  const handleViewCounted = useCallback(() => {
    setViewDeltaState((prev) => ({
      patternId: pattern?.id,
      delta: prev.patternId === pattern?.id ? prev.delta + 1 : 1,
    }))
  }, [pattern?.id])

  const userId = session?.user?.id
  const patternId = pattern?.id

  useEffect(() => {
    if (!userId || !patternId) return

    let cancelled = false

    const fetchUserStatus = async () => {
      const [collectionRes, likedRes] = await Promise.all([
        existInCollection(patternId.toString()),
        checkIsPatternLiked(patternId.toString()).catch(() => ({ data: false })),
      ])
      if (cancelled) return
      setIsInCollection(collectionRes.data || false)
      setIsLiked(likedRes.data || false)
    }

    void fetchUserStatus()

    return () => {
      cancelled = true
    }
  }, [patternId, userId])

  const handleToggleBookmark = useCallback(
    async (targetId: string) => {
      if (!targetId || !requireAuth('save_pattern')) {
        return
      }

      if (!isInCollection) {
        setShowCollectionPopup(true)
        return
      }

      setIsLoading(true)
      try {
        await removePatternFromCollection(targetId)
        setIsInCollection(false)
      } catch (error: unknown) {
        console.error('Error removing from collection:', error)
      } finally {
        setIsLoading(false)
      }
    },
    [requireAuth, isInCollection],
  )

  const handleSaveSuccess = useCallback(() => {
    setIsInCollection(true)
  }, [])

  const closeCollectionPopup = useCallback(() => {
    setShowCollectionPopup(false)
  }, [])

  const handleToggleLike = useCallback(async () => {
    if (!requireAuth('like')) {
      return
    }

    const targetId = pattern?.id?.toString() || ''
    if (!targetId) return

    setLikeLoading(true)

    const wasLiked = isLiked
    const optimisticIsLiked = !wasLiked
    setIsLiked(optimisticIsLiked)
    setLikeCount((prev) => (optimisticIsLiked ? prev + 1 : prev - 1))

    try {
      const newIsLiked = await toggleLike(targetId, 'FREE_PATTERN')
      if (newIsLiked !== optimisticIsLiked) {
        setIsLiked(newIsLiked)
        setLikeCount((prev) => (wasLiked ? prev + 1 : prev - 1))
      }
      setIsLiked(newIsLiked)
    } catch (error: unknown) {
      setIsLiked(wasLiked)
      setLikeCount((prev) => (wasLiked ? prev + 1 : prev - 1))
      console.error('Error toggling like:', error)
    } finally {
      setLikeLoading(false)
    }
  }, [requireAuth, pattern?.id, isLiked])

  return {
    isAuthenticated: Boolean(session?.user),
    isLoading,
    isInCollection,
    showCollectionPopup,
    isLiked,
    likeCount,
    likeLoading,
    viewCount,
    handleViewCounted,
    handleToggleBookmark,
    handleSaveSuccess,
    handleToggleLike,
    closeCollectionPopup,
  }
}

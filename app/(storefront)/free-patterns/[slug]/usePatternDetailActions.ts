'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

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
  handleViewCountReceived: (count: number) => void
  handleToggleBookmark: (patternId: string) => Promise<void>
  handleSaveSuccess: () => void
  handleToggleLike: () => Promise<void>
  closeCollectionPopup: () => void
}

export const usePatternDetailActions = (pattern: Pattern): UsePatternDetailActionsResult => {
  const { data: session } = useSession()
  const { requireAuth } = useRequireAuth()

  const patternId = pattern?.id
  const userId = session?.user?.id

  const [isLoading, setIsLoading] = useState(false)
  const [isInCollection, setIsInCollection] = useState(() => Boolean(pattern?.in_collection))
  const [showCollectionPopup, setShowCollectionPopup] = useState(false)

  const [isLiked, setIsLiked] = useState(() => Boolean(pattern?.is_liked))
  const [likeCount, setLikeCount] = useState(() => pattern?.likeCount ?? 0)
  const [likeLoading, setLikeLoading] = useState(false)
  const [reportedViewCount, setReportedViewCount] = useState<{
    patternId: Pattern['id']
    count: number
  }>()

  const isInCollectionRef = useRef(Boolean(pattern?.in_collection))
  const isLikedRef = useRef(Boolean(pattern?.is_liked))
  const likeLoadingRef = useRef(false)

  const initialViewCount = pattern?.viewCount ?? 0
  const viewCount =
    reportedViewCount && reportedViewCount.patternId === patternId
      ? Math.max(initialViewCount, reportedViewCount.count)
      : initialViewCount

  const handleViewCountReceived = useCallback(
    (count: number) => {
      setReportedViewCount({ patternId, count })
    },
    [patternId],
  )

  useEffect(() => {
    if (!userId || !patternId) return

    let cancelled = false
    const patternIdStr = patternId.toString()

    const fetchUserStatus = async () => {
      const [collectionRes, likedRes] = await Promise.all([
        existInCollection(patternIdStr),
        checkIsPatternLiked(patternIdStr).catch(() => ({ data: false })),
      ])
      if (cancelled) return
      const nextInCollection = Boolean(collectionRes.data)
      const nextIsLiked = Boolean(likedRes.data)
      isInCollectionRef.current = nextInCollection
      isLikedRef.current = nextIsLiked
      setIsInCollection(nextInCollection)
      setIsLiked(nextIsLiked)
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

      if (!isInCollectionRef.current) {
        setShowCollectionPopup(true)
        return
      }

      setIsLoading(true)
      try {
        await removePatternFromCollection(targetId)
        isInCollectionRef.current = false
        setIsInCollection(false)
      } catch (error: unknown) {
        console.error('Error removing from collection:', error)
      } finally {
        setIsLoading(false)
      }
    },
    [requireAuth],
  )

  const handleSaveSuccess = useCallback(() => {
    isInCollectionRef.current = true
    setIsInCollection(true)
  }, [])

  const closeCollectionPopup = useCallback(() => {
    setShowCollectionPopup(false)
  }, [])

  const handleToggleLike = useCallback(async () => {
    if (likeLoadingRef.current || !requireAuth('like')) {
      return
    }

    const targetId = patternId?.toString() || ''
    if (!targetId) return

    likeLoadingRef.current = true
    setLikeLoading(true)

    const wasLiked = isLikedRef.current
    const optimisticIsLiked = !wasLiked
    isLikedRef.current = optimisticIsLiked
    setIsLiked(optimisticIsLiked)
    setLikeCount((prev) => (optimisticIsLiked ? prev + 1 : prev - 1))

    try {
      const newIsLiked = await toggleLike(targetId, 'FREE_PATTERN')
      if (newIsLiked !== optimisticIsLiked) {
        isLikedRef.current = newIsLiked
        setIsLiked(newIsLiked)
        setLikeCount((prev) => (wasLiked ? prev + 1 : prev - 1))
      }
    } catch (error: unknown) {
      isLikedRef.current = wasLiked
      setIsLiked(wasLiked)
      setLikeCount((prev) => (wasLiked ? prev + 1 : prev - 1))
      console.error('Error toggling like:', error)
    } finally {
      likeLoadingRef.current = false
      setLikeLoading(false)
    }
  }, [requireAuth, patternId])

  return {
    isAuthenticated: Boolean(userId),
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
  }
}

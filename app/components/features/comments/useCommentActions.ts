'use client'

import { useCallback, useId, useState } from 'react'
import { useRouter } from 'next/navigation'

import { App } from 'antd'
import { useSession } from 'next-auth/react'

import { ROUTE_PATH, USER_ROLES } from '@/app/lib/constants'
import {
  createUpdateComment,
  deleteComment,
  fetchCommentReplies,
} from '@/app/lib/services/commentService'

import type { CommentData } from '@/app/lib/types'

interface UseCommentActionsOptions {
  comment: CommentData
  blogPostId?: string
  productId?: string
  freePatternId?: string
  onCommentUpdate: (isDelete?: boolean) => void
  level: number
}

export interface UseCommentActionsResult {
  commentId: string
  canEdit: boolean
  canDelete: boolean
  showReplies: boolean
  isReplying: boolean
  isEditing: boolean
  editContent: string
  submitting: boolean
  replies: CommentData[]
  loadingReplies: boolean
  setEditContent: (value: string) => void
  navigateToUserProfile: (userId: string) => void
  handleReplyClick: () => Promise<void>
  handleLoadReplies: () => Promise<void>
  handleDelete: () => Promise<void>
  handleEdit: () => void
  handleCancelEdit: () => void
  handleSaveEdit: () => Promise<void>
  handleReplySuccess: () => void
  handleChildCommentUpdate: (replyId: string, isDelete?: boolean) => void
}

export const useCommentActions = ({
  comment,
  blogPostId,
  productId,
  freePatternId,
  onCommentUpdate,
  level,
}: UseCommentActionsOptions): UseCommentActionsResult => {
  const { data: session } = useSession()
  const { notification } = App.useApp()
  const router = useRouter()
  const fallbackId = useId()

  const [showReplies, setShowReplies] = useState(false)
  const [isReplying, setIsReplying] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(comment.content || '')
  const [submitting, setSubmitting] = useState(false)
  const [replies, setReplies] = useState<CommentData[]>(comment.replies || [])
  const [loadedReplies, setLoadedReplies] = useState(false)
  const [loadingReplies, setLoadingReplies] = useState(false)

  const commentId = comment.id || fallbackId
  const canEdit = session?.user?.id === comment.userId
  const canDelete = canEdit || session?.user?.role === USER_ROLES.ADMIN

  const navigateToUserProfile = useCallback(
    (userId: string) => {
      if (userId) {
        router.push(`${ROUTE_PATH.PROFILE}/${userId}`)
      }
    },
    [router],
  )

  const loadRepliesFromServer = useCallback(async () => {
    setLoadingReplies(true)
    try {
      const fetchedReplies = await fetchCommentReplies(commentId)
      setReplies(fetchedReplies)
      setLoadedReplies(true)
    } catch (error: unknown) {
      console.error('Failed to load replies:', error)
    } finally {
      setLoadingReplies(false)
    }
  }, [commentId])

  const handleReplyClick = useCallback(async () => {
    setIsReplying((prev) => !prev)

    if (!loadedReplies && comment.replyCount > 0) {
      await loadRepliesFromServer()
    }

    if (comment.replyCount > 0) {
      setShowReplies((prev) => !prev)
    }
  }, [loadedReplies, comment.replyCount, loadRepliesFromServer])

  const handleLoadReplies = useCallback(async () => {
    if (!loadedReplies) {
      await loadRepliesFromServer()
    }
    setShowReplies((prev) => !prev)
  }, [loadedReplies, loadRepliesFromServer])

  const handleDelete = useCallback(async () => {
    const result = await deleteComment(commentId)
    if (!result.success) {
      notification.error({ message: 'Failed', description: result.message })
      return
    }

    if (level > 0 && comment.parentId) {
      onCommentUpdate(true)
    } else {
      onCommentUpdate()
    }
  }, [commentId, notification, level, comment.parentId, onCommentUpdate])

  const handleEdit = useCallback(() => {
    setIsEditing(true)
    setEditContent(comment.content || '')
  }, [comment.content])

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false)
  }, [])

  const handleSaveEdit = useCallback(async () => {
    if (!editContent.trim()) return

    setSubmitting(true)
    try {
      const result = await createUpdateComment({
        id: commentId,
        blogPostId,
        productId,
        freePatternId,
        content: editContent,
        parentId: comment.parentId || undefined,
      })

      if (result.success) {
        setIsEditing(false)
        if (level > 0 && comment.parentId) {
          onCommentUpdate(false)
        } else {
          onCommentUpdate()
        }
      }
    } catch (error: unknown) {
      console.error('Error updating comment:', error)
    } finally {
      setSubmitting(false)
    }
  }, [
    editContent,
    commentId,
    blogPostId,
    productId,
    freePatternId,
    comment.parentId,
    level,
    onCommentUpdate,
  ])

  const handleReplySuccess = useCallback(() => {
    const loadNewReplies = async () => {
      try {
        const fetchedReplies = await fetchCommentReplies(commentId)
        setReplies(fetchedReplies)
        setShowReplies(true)
      } catch (error: unknown) {
        console.error('Failed to load new replies:', error)
      }
    }

    void loadNewReplies()
    setLoadedReplies(true)
    setIsReplying(false)
    onCommentUpdate()
  }, [commentId, onCommentUpdate])

  const handleChildCommentUpdate = useCallback(
    (replyId: string, isDelete = false) => {
      if (isDelete) {
        setReplies((prevReplies) => prevReplies.filter((r) => r.id !== replyId))
      } else {
        const updateReplies = async () => {
          try {
            const fetchedReplies = await fetchCommentReplies(commentId)
            setReplies(fetchedReplies)
          } catch (error: unknown) {
            console.error('Failed to update replies:', error)
          }
        }
        void updateReplies()
      }

      onCommentUpdate()
    },
    [commentId, onCommentUpdate],
  )

  return {
    commentId,
    canEdit,
    canDelete,
    showReplies,
    isReplying,
    isEditing,
    editContent,
    submitting,
    replies,
    loadingReplies,
    setEditContent,
    navigateToUserProfile,
    handleReplyClick,
    handleLoadReplies,
    handleDelete,
    handleEdit,
    handleCancelEdit,
    handleSaveEdit,
    handleReplySuccess,
    handleChildCommentUpdate,
  }
}

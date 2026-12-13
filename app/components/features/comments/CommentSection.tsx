'use client'

import React, { useCallback, useEffect, useState } from 'react'

import { Button, Divider, Spin, Typography } from 'antd'
import { useInView } from 'react-intersection-observer'

import { fetchAllCommentsCount, fetchRootComments } from '@/app/lib/services/commentService'

import CommentForm from './CommentForm'
import CommentItem from './CommentItem'

import type { CommentData } from '@/app/lib/types'

const PAGE_SIZE = 10

const TITLE_STYLE = { margin: 0 } as const
const FORM_WRAP_STYLE = { marginBottom: 24 } as const
const LOAD_MORE_SENTINEL_STYLE = { height: '20px', margin: '20px 0' } as const
const CENTER_SMALL_PAD_STYLE = { textAlign: 'center', padding: '10px 0' } as const

const SMALL_SPIN_NODE = (
  <div style={CENTER_SMALL_PAD_STYLE}>
    <Spin size="small" />
  </div>
)

const LOADING_COMMENTS_NODE = (
  <div style={{ textAlign: 'center', padding: 24 }}>
    <Spin />
  </div>
)

const EMPTY_COMMENTS_NODE = (
  <div style={{ textAlign: 'center', padding: 24 }}>
    <Typography.Text type="secondary">
      Chưa có bình luận nào. Hãy để lại bình luận đầu tiên!
    </Typography.Text>
  </div>
)

interface CommentSectionProps {
  id: string
  type: 'blog' | 'product' | 'free-pattern'
}

const getContentProps = (id: string, type: CommentSectionProps['type']) => {
  switch (type) {
    case 'blog':
      return { blogPostId: id }
    case 'product':
      return { productId: id }
    case 'free-pattern':
      return { freePatternId: id }
  }
}

const getCommentKey = (comment: CommentData, index: number): string =>
  comment.id ? comment.id.toString() : `comment-${index}`

const CommentSection: React.FC<CommentSectionProps> = ({ id, type }) => {
  const [comments, setComments] = useState<CommentData[]>([])
  const [loading, setLoading] = useState(true)
  const [commentCount, setCommentCount] = useState(0)
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0.5,
    triggerOnce: false,
  })

  useEffect(() => {
    let cancelled = false

    const loadInitialComments = async () => {
      try {
        const count = await fetchAllCommentsCount(id, type)
        if (cancelled) return
        setCommentCount(count)

        if (count > 0) {
          const data = await fetchRootComments(id, type, 0, PAGE_SIZE)
          if (cancelled) return
          setComments(data.contents || [])
          setHasMore(!data.last)
          setPage(data.pageNo)
        } else {
          setComments([])
          setHasMore(false)
          setPage(0)
        }
      } catch (error: unknown) {
        console.error('Failed to load comments: ', error)
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadInitialComments()

    return () => {
      cancelled = true
    }
  }, [id, type, refreshTrigger])

  const loadMoreComments = useCallback(async () => {
    if (loading || !hasMore) return

    const nextPage = page + 1
    setLoading(true)
    try {
      const data = await fetchRootComments(id, type, nextPage, PAGE_SIZE)
      setComments((prevComments) => [...prevComments, ...(data.contents || [])])
      setHasMore(!data.last)
      setPage(data.pageNo)
    } catch (error: unknown) {
      console.error('Failed to load more comments: ', error)
    } finally {
      setLoading(false)
    }
  }, [loading, hasMore, page, id, type])

  useEffect(() => {
    if (!inView || !hasMore || loading) return

    let cancelled = false
    const nextPage = page + 1

    const loadNext = async () => {
      setLoading(true)
      try {
        const data = await fetchRootComments(id, type, nextPage, PAGE_SIZE)
        if (cancelled) return
        setComments((prevComments) => [...prevComments, ...(data.contents || [])])
        setHasMore(!data.last)
        setPage(data.pageNo)
      } catch (error: unknown) {
        console.error('Failed to load more comments: ', error)
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadNext()

    return () => {
      cancelled = true
    }
  }, [inView, hasMore, loading, page, id, type])

  const handleCommentUpdate = useCallback(() => {
    setPage(0)
    setLoading(true)
    setRefreshTrigger((prev) => prev + 1)
  }, [])

  const contentProps = getContentProps(id, type)

  return (
    <div className="comment-section">
      <Divider orientation="left">
        <Typography.Title level={4} style={TITLE_STYLE}>
          Bình luận ({commentCount})
        </Typography.Title>
      </Divider>

      <div style={FORM_WRAP_STYLE}>
        <CommentForm {...contentProps} onSuccess={handleCommentUpdate} />
      </div>

      {comments.length > 0 ? (
        <div className="comment-list">
          {comments.map((comment, index) => (
            <CommentItem
              key={getCommentKey(comment, index)}
              comment={comment}
              {...contentProps}
              onCommentUpdate={handleCommentUpdate}
            />
          ))}

          <div ref={loadMoreRef} style={LOAD_MORE_SENTINEL_STYLE}>
            {loading && hasMore ? SMALL_SPIN_NODE : null}
          </div>

          {hasMore && !loading ? (
            <div style={CENTER_SMALL_PAD_STYLE}>
              <Button onClick={() => void loadMoreComments()}>Xem thêm bình luận</Button>
            </div>
          ) : null}
        </div>
      ) : loading ? (
        LOADING_COMMENTS_NODE
      ) : (
        EMPTY_COMMENTS_NODE
      )}
    </div>
  )
}

export default CommentSection

'use client'

import React from 'react'

import { Button } from 'antd'

import type { CommentData } from '@/app/lib/types'

interface CommentReplyListProps {
  commentId: string
  replyCount: number
  replies: CommentData[]
  showReplies: boolean
  loadingReplies: boolean
  onToggleReplies: () => void
  renderReply: (reply: CommentData, key: string) => React.ReactNode
}

const CommentReplyList: React.FC<CommentReplyListProps> = ({
  commentId,
  replyCount,
  replies,
  showReplies,
  loadingReplies,
  onToggleReplies,
  renderReply,
}) => {
  const getReplyKey = (reply: CommentData, index: number): string =>
    reply.id ? reply.id.toString() : `reply-${commentId}-${index}`

  return (
    <>
      {replyCount > 0 && !showReplies && (
        <Button
          type="link"
          onClick={onToggleReplies}
          style={{ paddingLeft: 0 }}
          loading={loadingReplies}
        >
          Xem {replyCount} câu trả lời
        </Button>
      )}

      {showReplies && replies.length > 0 && (
        <div className="comment-replies" style={{ marginTop: 8 }}>
          {replies.map((reply, index) => renderReply(reply, getReplyKey(reply, index)))}
          <Button type="text" onClick={onToggleReplies} style={{ marginTop: 8 }}>
            Ẩn câu trả lời
          </Button>
        </div>
      )}
    </>
  )
}

export default CommentReplyList

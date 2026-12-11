'use client'

import React, { memo } from 'react'

import { Button } from 'antd'

import type { CommentData } from '@/app/lib/types'

const VIEW_BUTTON_STYLE = { paddingLeft: 0 } as const
const TOP_MARGIN_8 = { marginTop: 8 } as const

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
      {replyCount > 0 && !showReplies ? (
        <Button
          type="link"
          onClick={onToggleReplies}
          style={VIEW_BUTTON_STYLE}
          loading={loadingReplies}
        >
          Xem {replyCount} câu trả lời
        </Button>
      ) : null}

      {showReplies && replies.length > 0 ? (
        <div className="comment-replies" style={TOP_MARGIN_8}>
          {replies.map((reply, index) => renderReply(reply, getReplyKey(reply, index)))}
          <Button type="text" onClick={onToggleReplies} style={TOP_MARGIN_8}>
            Ẩn câu trả lời
          </Button>
        </div>
      ) : null}
    </>
  )
}

export default memo(CommentReplyList)

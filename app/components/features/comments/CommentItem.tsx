'use client'

import React, { memo } from 'react'

import { UserOutlined } from '@ant-design/icons'
import { Avatar, Button, Form, Input, Space, Typography } from 'antd'
import { useLocale } from 'next-intl'

import CommentActionBar from './CommentActionBar'
import CommentForm from './CommentForm'
import CommentReplyList from './CommentReplyList'
import { useCommentActions } from './useCommentActions'

import type { CommentData } from '@/app/lib/types'

const { TextArea } = Input

const USER_ICON = <UserOutlined />
const CONTENT_ROW_STYLE = { display: 'flex' } as const
const AVATAR_STYLE = {
  backgroundColor: '#FF8282',
  verticalAlign: 'middle',
  cursor: 'pointer',
} as const
const BODY_COL_STYLE = { marginLeft: 12, flex: 1 } as const
const TOP_MARGIN_8 = { marginTop: 8 } as const
const FORM_ITEM_STYLE = { marginBottom: 12 } as const
const TEXTAREA_AUTOSIZE = { minRows: 2, maxRows: 6 }
const ACTIONS_END_STYLE = { display: 'flex', justifyContent: 'flex-end' } as const
const BUBBLE_STYLE = {
  backgroundColor: '#f0f2f5',
  borderRadius: 18,
  padding: '8px 12px',
  display: 'inline-block',
  maxWidth: '100%',
} as const
const POINTER_STYLE = { cursor: 'pointer' } as const
const MENTION_STYLE = { marginLeft: 4, cursor: 'pointer' } as const
const COMMENT_PARAGRAPH_STYLE = { marginBottom: 0, whiteSpace: 'pre-wrap' } as const

interface CommentItemProps {
  comment: CommentData
  blogPostId?: string
  productId?: string
  freePatternId?: string
  onCommentUpdate: (isDelete?: boolean) => void
  level?: number
}

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  blogPostId,
  productId,
  freePatternId,
  onCommentUpdate,
  level = 0,
}) => {
  const locale = useLocale()
  const {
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
  } = useCommentActions({
    comment,
    blogPostId,
    productId,
    freePatternId,
    onCommentUpdate,
    level,
  })

  const fallbackCharacter = comment.username.charAt(0).toUpperCase()

  return (
    <div className="comment-item" style={{ marginBottom: 16, marginLeft: level > 0 ? 40 : 0 }}>
      <div className="comment-content" style={CONTENT_ROW_STYLE}>
        <Avatar
          src={comment.userAvatar}
          style={AVATAR_STYLE}
          icon={comment.userAvatar ? undefined : USER_ICON}
          alt={comment.username || 'Ẩn danh'}
          onClick={() => navigateToUserProfile(comment.userId)}
        >
          {fallbackCharacter}
        </Avatar>

        <div style={BODY_COL_STYLE}>
          {isEditing ? (
            <div className="comment-edit-form" style={TOP_MARGIN_8}>
              <Form layout="vertical">
                <Form.Item style={FORM_ITEM_STYLE}>
                  <TextArea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    autoSize={TEXTAREA_AUTOSIZE}
                  />
                </Form.Item>
                <div style={ACTIONS_END_STYLE}>
                  <Space>
                    <Button size="small" onClick={handleCancelEdit}>
                      Hủy
                    </Button>
                    <Button
                      type="primary"
                      size="small"
                      onClick={handleSaveEdit}
                      loading={submitting}
                    >
                      Lưu
                    </Button>
                  </Space>
                </div>
              </Form>
            </div>
          ) : (
            <>
              <div className="comment-bubble" style={BUBBLE_STYLE}>
                <Typography.Text
                  strong
                  style={POINTER_STYLE}
                  onClick={() => navigateToUserProfile(comment.userId)}
                >
                  {comment.username || 'Ẩn danh'}
                </Typography.Text>
                {comment.mentionedUsername && comment.mentionedUserId ? (
                  <Typography.Text
                    type="secondary"
                    style={MENTION_STYLE}
                    onClick={() => navigateToUserProfile(comment.mentionedUserId || '')}
                  >
                    @{comment.mentionedUsername}
                  </Typography.Text>
                ) : null}
                <Typography.Paragraph style={COMMENT_PARAGRAPH_STYLE}>
                  {comment.content || ''}
                </Typography.Paragraph>
              </div>

              <CommentActionBar
                createdDate={comment.createdDate}
                locale={locale}
                canEdit={canEdit}
                canDelete={canDelete}
                onReplyClick={handleReplyClick}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </>
          )}

          {isReplying ? (
            <div style={TOP_MARGIN_8}>
              <CommentForm
                blogPostId={blogPostId}
                productId={productId}
                freePatternId={freePatternId}
                parentId={commentId}
                mentionedUserId={comment.userId}
                mentionedUsername={comment.username}
                onSuccess={handleReplySuccess}
              />
            </div>
          ) : null}

          <CommentReplyList
            commentId={commentId}
            replyCount={comment.replyCount}
            replies={replies}
            showReplies={showReplies}
            loadingReplies={loadingReplies}
            onToggleReplies={handleLoadReplies}
            renderReply={(reply, key) => (
              <MemoizedCommentItem
                key={key}
                comment={reply}
                blogPostId={blogPostId}
                productId={productId}
                freePatternId={freePatternId}
                onCommentUpdate={(isDelete = false) => handleChildCommentUpdate(reply.id, isDelete)}
                level={level + 1}
              />
            )}
          />
        </div>
      </div>
    </div>
  )
}

const MemoizedCommentItem = memo(CommentItem)

export default MemoizedCommentItem

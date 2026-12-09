'use client'

import React from 'react'

import { UserOutlined } from '@ant-design/icons'
import { Avatar, Button, Form, Input, Space, Typography } from 'antd'
import { useLocale } from 'next-intl'

import CommentActionBar from './CommentActionBar'
import CommentForm from './CommentForm'
import CommentReplyList from './CommentReplyList'
import { useCommentActions } from './useCommentActions'

import type { CommentData } from '@/app/lib/types'

const { TextArea } = Input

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
      <div className="comment-content" style={{ display: 'flex' }}>
        <Avatar
          src={comment.userAvatar}
          style={{ backgroundColor: '#FF8282', verticalAlign: 'middle', cursor: 'pointer' }}
          icon={!comment.userAvatar && <UserOutlined />}
          alt={comment.username || 'Ẩn danh'}
          onClick={() => navigateToUserProfile(comment.userId)}
        >
          {fallbackCharacter}
        </Avatar>

        <div style={{ marginLeft: 12, flex: 1 }}>
          {isEditing ? (
            <div className="comment-edit-form" style={{ marginTop: 8 }}>
              <Form layout="vertical">
                <Form.Item style={{ marginBottom: 12 }}>
                  <TextArea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    autoSize={{ minRows: 2, maxRows: 6 }}
                  />
                </Form.Item>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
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
              <div
                className="comment-bubble"
                style={{
                  backgroundColor: '#f0f2f5',
                  borderRadius: 18,
                  padding: '8px 12px',
                  display: 'inline-block',
                  maxWidth: '100%',
                }}
              >
                <Typography.Text
                  strong
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigateToUserProfile(comment.userId)}
                >
                  {comment.username || 'Ẩn danh'}
                </Typography.Text>
                {comment.mentionedUsername && comment.mentionedUserId && (
                  <Typography.Text
                    type="secondary"
                    style={{ marginLeft: 4, cursor: 'pointer' }}
                    onClick={() => navigateToUserProfile(comment.mentionedUserId || '')}
                  >
                    @{comment.mentionedUsername}
                  </Typography.Text>
                )}
                <Typography.Paragraph style={{ marginBottom: 0, whiteSpace: 'pre-wrap' }}>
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

          {isReplying && (
            <div style={{ marginTop: 8 }}>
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
          )}

          <CommentReplyList
            commentId={commentId}
            replyCount={comment.replyCount}
            replies={replies}
            showReplies={showReplies}
            loadingReplies={loadingReplies}
            onToggleReplies={handleLoadReplies}
            renderReply={(reply, key) => (
              <CommentItem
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

export default CommentItem

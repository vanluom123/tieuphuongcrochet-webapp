'use client'

import React from 'react'

import { DeleteOutlined, EditOutlined, EllipsisOutlined } from '@ant-design/icons'
import { Button, Dropdown, Space, Typography } from 'antd'

import { timeUtils } from '@/app/lib/utils'

import type { MenuProps } from 'antd'

interface CommentActionBarProps {
  createdDate: string
  locale: string
  canEdit: boolean
  canDelete: boolean
  onReplyClick: () => void
  onEdit: () => void
  onDelete: () => void
}

const CommentActionBar: React.FC<CommentActionBarProps> = ({
  createdDate,
  locale,
  canEdit,
  canDelete,
  onReplyClick,
  onEdit,
  onDelete,
}) => {
  const menuItems: MenuProps['items'] = []
  if (canEdit) {
    menuItems.push({
      key: 'edit',
      label: 'Sửa',
      icon: <EditOutlined />,
      onClick: onEdit,
    })
  }
  if (canDelete) {
    menuItems.push({
      key: 'delete',
      label: 'Xóa',
      icon: <DeleteOutlined />,
      onClick: onDelete,
    })
  }

  return (
    <div className="comment-actions" style={{ marginTop: 4 }}>
      <Space size="middle">
        <Button type="link" size="small" onClick={onReplyClick}>
          Trả lời
        </Button>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {timeUtils.timeAgo(createdDate, locale)}
        </Typography.Text>
        {menuItems.length > 0 && (
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <Button type="text" icon={<EllipsisOutlined />} size="small" />
          </Dropdown>
        )}
      </Space>
    </div>
  )
}

export default CommentActionBar

'use client'

import React, { memo } from 'react'

import { DeleteOutlined, EditOutlined, EllipsisOutlined } from '@ant-design/icons'
import { Button, Dropdown, Space, Typography } from 'antd'

import { timeUtils } from '@/app/lib/utils'

import type { MenuProps } from 'antd'

const ACTIONS_STYLE = { marginTop: 4 } as const
const TIME_STYLE = { fontSize: 12 } as const
const EDIT_ICON = <EditOutlined />
const DELETE_ICON = <DeleteOutlined />
const ELLIPSIS_ICON = <EllipsisOutlined />
const DROPDOWN_TRIGGER: 'click'[] = ['click']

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
      icon: EDIT_ICON,
      onClick: onEdit,
    })
  }
  if (canDelete) {
    menuItems.push({
      key: 'delete',
      label: 'Xóa',
      icon: DELETE_ICON,
      onClick: onDelete,
    })
  }

  return (
    <div className="comment-actions" style={ACTIONS_STYLE}>
      <Space size="middle">
        <Button type="link" size="small" onClick={onReplyClick}>
          Trả lời
        </Button>
        <Typography.Text type="secondary" style={TIME_STYLE}>
          {timeUtils.timeAgo(createdDate, locale)}
        </Typography.Text>
        {menuItems.length > 0 ? (
          <Dropdown menu={{ items: menuItems }} trigger={DROPDOWN_TRIGGER}>
            <Button type="text" icon={ELLIPSIS_ICON} size="small" />
          </Dropdown>
        ) : null}
      </Space>
    </div>
  )
}

export default memo(CommentActionBar)

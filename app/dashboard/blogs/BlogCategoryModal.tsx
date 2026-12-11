'use client'

import { useCallback, useState } from 'react'
import { Button, Flex, Input, List, Modal, Popconfirm } from 'antd'
import { DeleteOutlined } from '@ant-design/icons'

import { notification } from '@/app/lib/notify'
import {
  createBlogCategory,
  deleteBlogCategory,
  updateBlogCategory,
} from '@/app/lib/services/blogCategoryService'

import type { CSSProperties } from 'react'
import type { BlogCategory } from '@/app/lib/services/blogCategoryService'

const DELETE_ICON = <DeleteOutlined />
const EDIT_BOX_STYLE: CSSProperties = {
  border: '1px solid #d9d9d9',
  padding: '12px',
  borderRadius: '6px',
  background: '#fafafa',
}
const EDIT_LABEL_STYLE: CSSProperties = { fontWeight: 'bold' }
const FLEX_ONE_STYLE: CSSProperties = { flex: 1 }

interface BlogCategoryModalProps {
  open: boolean
  blogCategories: BlogCategory[]
  onClose: () => void
  onReload: () => Promise<void>
  onCategoryDeleted: (id: string) => void
}

export default function BlogCategoryModal({
  open,
  blogCategories,
  onClose,
  onReload,
  onCategoryDeleted,
}: BlogCategoryModalProps) {
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryNameEn, setNewCategoryNameEn] = useState('')
  const [editingCategory, setEditingCategory] = useState<BlogCategory | null>(null)
  const [categoryLoading, setCategoryLoading] = useState(false)

  const handleClose = useCallback(() => {
    setEditingCategory(null)
    setNewCategoryName('')
    setNewCategoryNameEn('')
    onClose()
  }, [onClose])

  const handleAddCategory = useCallback(async () => {
    if (!newCategoryName.trim()) return
    setCategoryLoading(true)
    try {
      const res = await createBlogCategory({
        name: newCategoryName,
        nameEn: newCategoryNameEn.trim() || undefined,
      })
      if (res.success) {
        notification.success({
          message: 'Success',
          description: 'Create blog category successfully',
        })
        setNewCategoryName('')
        setNewCategoryNameEn('')
        await onReload()
      } else {
        notification.error({ message: 'Failed', description: res.message })
      }
    } finally {
      setCategoryLoading(false)
    }
  }, [newCategoryName, newCategoryNameEn, onReload])

  const handleUpdateCategory = useCallback(async () => {
    if (!editingCategory || !editingCategory.name.trim()) return
    setCategoryLoading(true)
    try {
      const res = await updateBlogCategory({
        id: editingCategory.id,
        name: editingCategory.name,
        nameEn: editingCategory.nameEn?.trim() || undefined,
      })
      if (res.success) {
        notification.success({
          message: 'Success',
          description: 'Update blog category successfully',
        })
        setEditingCategory(null)
        await onReload()
      } else {
        notification.error({ message: 'Failed', description: res.message })
      }
    } finally {
      setCategoryLoading(false)
    }
  }, [editingCategory, onReload])

  const handleDeleteCategory = useCallback(
    async (id: string) => {
      const res = await deleteBlogCategory(id)
      if (res.success) {
        notification.success({
          message: 'Success',
          description: 'Delete blog category successfully',
        })
      } else {
        notification.error({ message: 'Failed', description: res.message })
      }
      onCategoryDeleted(id)
      await onReload()
    },
    [onCategoryDeleted, onReload],
  )

  return (
    <Modal title="Manage Blog Categories" open={open} onCancel={handleClose} footer={null}>
      <Flex vertical gap={12}>
        {editingCategory ? (
          <Flex vertical gap={8} style={EDIT_BOX_STYLE}>
            <div style={EDIT_LABEL_STYLE}>Edit Category:</div>
            <Input
              placeholder="Edit category name (VI)"
              value={editingCategory.name}
              onChange={(e) =>
                setEditingCategory((prev) => (prev ? { ...prev, name: e.target.value } : prev))
              }
            />
            <Input
              placeholder="Edit category name (EN)"
              value={editingCategory.nameEn || ''}
              onChange={(e) =>
                setEditingCategory((prev) => (prev ? { ...prev, nameEn: e.target.value } : prev))
              }
            />
            <Flex gap={8} justify="end">
              <Button size="small" onClick={() => setEditingCategory(null)}>
                Cancel
              </Button>
              <Button
                type="primary"
                size="small"
                loading={categoryLoading}
                onClick={handleUpdateCategory}
              >
                Save
              </Button>
            </Flex>
          </Flex>
        ) : (
          <Flex vertical gap={8}>
            <Input
              placeholder="Enter new category name (VI)"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onPressEnter={handleAddCategory}
            />
            <Flex gap={8} align="center">
              <Input
                placeholder="Enter new category name (EN)"
                value={newCategoryNameEn}
                onChange={(e) => setNewCategoryNameEn(e.target.value)}
                style={FLEX_ONE_STYLE}
              />
              <Button type="primary" loading={categoryLoading} onClick={handleAddCategory}>
                Add
              </Button>
            </Flex>
          </Flex>
        )}
        <List
          dataSource={blogCategories}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button key="edit" size="small" onClick={() => setEditingCategory(item)}>
                  Edit
                </Button>,
                <Popconfirm
                  key="delete"
                  title="Delete this category?"
                  onConfirm={() => handleDeleteCategory(item.id)}
                >
                  <Button danger size="small" icon={DELETE_ICON} />
                </Popconfirm>,
              ]}
            >
              <List.Item.Meta
                title={item.name}
                description={item.nameEn ? `EN: ${item.nameEn}` : undefined}
              />
            </List.Item>
          )}
        />
      </Flex>
    </Modal>
  )
}

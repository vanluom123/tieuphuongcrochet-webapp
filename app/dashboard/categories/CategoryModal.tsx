'use client'

import { useEffect, useState } from 'react'
import { Button, Checkbox, Divider, Form, Input, List, Modal, Popconfirm, Typography } from 'antd'
import { DeleteOutlined, SaveOutlined } from '@ant-design/icons'

import { notification } from '@/app/lib/notify'
import { createCategory, deleteCategory, updateCategory } from '@/app/lib/services/categoryService'

import type { CheckboxOptionType, CheckboxProps } from 'antd'
import type { Category, DataType } from '@/app/lib/types'

interface CategoryModalProps {
  categorySelected: DataType
  setCategorySelected: (category: DataType) => void
  isModalOpen: boolean
  setIsModalOpen: (open: boolean) => void
  categories: CheckboxOptionType<string>[]
  reloadCategories: () => void
}

interface ChildCategoryItem {
  key: string
  name: string
}

export default function CategoryModal({
  isModalOpen,
  setIsModalOpen,
  categorySelected,
  setCategorySelected,
  categories,
  reloadCategories,
}: CategoryModalProps) {
  const [form] = Form.useForm<Category>()
  const [childForm] = Form.useForm<Record<string, string>>()
  const [checkedList, setCheckedList] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const isEditing = Object.keys(categorySelected || {}).length > 0
  const checkAll = categories.length === checkedList.length
  const indeterminate = checkedList.length > 0 && checkedList.length < categories.length

  useEffect(() => {
    if (!isModalOpen) return
    if (isEditing) {
      form.setFieldsValue({
        name: categorySelected.name,
        nameEn: categorySelected.nameEn,
      })
    } else {
      form.resetFields()
    }
  }, [categorySelected, isEditing, isModalOpen, form])

  const handleOk = () => {
    setLoading(true)
    form
      .validateFields()
      .then(async (values) => {
        let sendData: Category = {
          name: values.name,
          nameEn: values.nameEn,
        }

        if (isEditing) {
          sendData = {
            ...sendData,
            id: categorySelected.key,
          }
          const res = await updateCategory(sendData)
          if (res.success) {
            notification.success({
              message: 'Success',
              description: 'Update category successfully',
            })
          } else {
            notification.error({ message: 'Failed', description: res.message })
          }
        } else {
          sendData = {
            ...sendData,
            parentIds: checkedList,
          }
          const res = await createCategory(sendData)
          if (res.success) {
            notification.success({
              message: 'Success',
              description: 'Create category successfully',
            })
          } else {
            notification.error({ message: 'Failed', description: res.message })
          }
        }

        reloadCategories()
        setCategorySelected({} as DataType)
        form.resetFields()
        setIsModalOpen(false)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const handleCancel = () => {
    setCategorySelected({} as DataType)
    childForm.resetFields()
    form.resetFields()
    setCheckedList([])
    setIsModalOpen(false)
  }

  const onDelete = async (id: string) => {
    const res = await deleteCategory(id)
    if (res.success) {
      notification.success({ message: 'Success', description: 'Delete category successfully' })
    } else {
      notification.error({ message: 'Failed', description: res.message })
    }
    reloadCategories()
    setCategorySelected({} as DataType)
    setIsModalOpen(false)
  }

  const onUpdateChildCategory = (index: string) => {
    childForm
      .validateFields()
      .then(async (values) => {
        setLoading(true)
        const sendData: Category = {
          id: index,
          name: values[`children${index}`],
        }

        const existingChild = (categorySelected.children as ChildCategoryItem[] | undefined)?.find(
          (child) => child.key === index,
        )

        if (sendData.name !== existingChild?.name) {
          const res = await updateCategory(sendData)
          if (res.success) {
            notification.success({
              message: 'Success',
              description: 'Update category successfully',
            })
          } else {
            notification.error({ message: 'Failed', description: res.message })
          }
          reloadCategories()
          setCategorySelected({} as DataType)
          childForm.resetFields()
          setIsModalOpen(false)
        }
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }

  const onCheckAllChange: CheckboxProps['onChange'] = (e) => {
    setCheckedList(e.target.checked ? categories.map((category) => category.value) : [])
  }

  const childActions = (key: string) => [
    <Button
      key="save"
      shape="circle"
      icon={<SaveOutlined />}
      onClick={() => onUpdateChildCategory(key)}
    />,
    <Popconfirm key="delete" title="Sure to delete?" onConfirm={() => onDelete(key)}>
      <Button shape="circle" icon={<DeleteOutlined />} />
    </Popconfirm>,
  ]

  const onChange = (list: string[]) => {
    setCheckedList(list)
  }

  return (
    <Modal
      title={isEditing ? 'Update the category' : 'Create a new category'}
      open={isModalOpen}
      onOk={handleOk}
      confirmLoading={loading}
      cancelButtonProps={{ disabled: loading }}
      onCancel={handleCancel}
    >
      <Form layout="vertical" name="CUCategoryForm" form={form} disabled={loading}>
        <Form.Item
          name="name"
          label="Category name (VI)"
          rules={[{ required: true, message: 'Please enter category name' }]}
        >
          <Input placeholder="Category name (Vietnamese)" />
        </Form.Item>
        <Form.Item name="nameEn" label="Category name (EN)">
          <Input placeholder="Category name (English)" />
        </Form.Item>

        {!isEditing && (
          <Form.Item label="Parents">
            <Checkbox indeterminate={indeterminate} onChange={onCheckAllChange} checked={checkAll}>
              Check all
            </Checkbox>
            <Divider />
            <Checkbox.Group options={categories} value={checkedList} onChange={onChange} />
          </Form.Item>
        )}
      </Form>

      <Form name="childrenForm" layout="inline" form={childForm} disabled={loading}>
        <Form.Item label="Children">
          <List
            itemLayout="horizontal"
            dataSource={categorySelected?.children as ChildCategoryItem[] | undefined}
            renderItem={(item, index) => (
              <List.Item key={item.key} actions={childActions(item.key)}>
                <Typography.Text>[{index + 1}]</Typography.Text>
                <Form.Item name={`children${item.key}`} initialValue={item.name}>
                  <Input placeholder="Child category" />
                </Form.Item>
              </List.Item>
            )}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}

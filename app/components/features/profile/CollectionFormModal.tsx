'use client'

import { useEffect, useState } from 'react'

import { Form, Input, Modal } from 'antd'
import { useTranslations } from 'next-intl'

import { notification } from '@/app/lib/notify'
import {
  createCollection,
  fetchCollectionById,
  updateCollection,
} from '@/app/lib/services/profileService'

const { Item } = Form

interface CollectionFormModalProps {
  modalData: {
    open: boolean
    id: string
  }
  setModalData: (data: { open: boolean; id: string }) => void
  onRefreshData: () => void
  userId: string
}

const CollectionFormModal = ({
  modalData,
  setModalData,
  onRefreshData,
  userId,
}: CollectionFormModalProps) => {
  const [form] = Form.useForm<{ name: string }>()
  const t = useTranslations('Profile')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  const fetchKey = modalData.open && modalData.id ? `${userId}:${modalData.id}` : null
  const isFetching = fetchKey !== null && loadedKey !== fetchKey
  const loading = isSubmitting || isFetching

  useEffect(() => {
    if (!fetchKey || !modalData.id) return

    let cancelled = false
    fetchCollectionById(userId, modalData.id)
      .then((res) => {
        if (!cancelled) {
          form.setFieldsValue(res.data)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          console.error('Error loading collection:', error)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedKey(fetchKey)
        }
      })

    return () => {
      cancelled = true
    }
  }, [fetchKey, modalData.id, userId, form])

  const resetModalState = () => {
    form.resetFields()
    setLoadedKey(null)
  }

  const onHandleCancel = () => {
    resetModalState()
    setModalData({ open: false, id: '' })
  }

  const onHandleOk = () => {
    form.submit()
  }

  const onSubmitForm = async (name: string) => {
    setIsSubmitting(true)
    try {
      const res = modalData.id
        ? await updateCollection(modalData.id, name)
        : await createCollection(name)

      resetModalState()
      setModalData({ open: false, id: '' })
      notification[res.success ? 'success' : 'error']({
        message: res.success ? 'Success' : 'Failed',
        description: res.message,
      })

      if (res.success) {
        onRefreshData()
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      title={t('collections.add')}
      centered
      open={modalData.open}
      onOk={onHandleOk}
      onCancel={onHandleCancel}
      afterClose={resetModalState}
      destroyOnHidden={true}
      confirmLoading={loading}
    >
      <Form form={form} onFinish={({ name }) => onSubmitForm(name)}>
        <Item name="name" rules={[{ required: true, message: 'Please input collection name!' }]}>
          <Input placeholder={t('collections.name')} />
        </Item>
      </Form>
    </Modal>
  )
}

export default CollectionFormModal

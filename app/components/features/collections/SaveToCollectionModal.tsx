'use client'

import { useEffect, useState } from 'react'

import { CheckOutlined, CloseOutlined, FolderOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Col, Empty, Form, Grid, Input, List, Modal, Row, Spin } from 'antd'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import { savePatternToCollection } from '@/app/lib/services/collectionService'
import { createCollection, fetchUserCollections } from '@/app/lib/services/profileService'

import type { Collection } from '@/app/lib/types'

import styles from './SaveToCollectionModal.module.scss'

interface CollectionPopupProps {
  isOpen: boolean
  onClose: () => void
  patternId: string
  patternName?: string
  onSuccess?: () => void
}

const CollectionPopup = ({
  isOpen,
  onClose,
  patternId,
  patternName,
  onSuccess,
}: CollectionPopupProps) => {
  const t = useTranslations('CollectionPopup')
  const { message } = App.useApp()
  const { data: session } = useSession()
  const [form] = Form.useForm()
  const screens = Grid.useBreakpoint()

  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  useEffect(() => {
    const userId = session?.user?.id
    if (!isOpen || !userId) return

    let cancelled = false

    const loadCollections = async () => {
      setLoading(true)
      try {
        const userCollections = await fetchUserCollections(userId)
        if (!cancelled) {
          setCollections(userCollections)
        }
      } catch (error: unknown) {
        console.error('Error fetching collections:', error)
        if (!cancelled) {
          message.error(t('fetchError'))
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadCollections()

    return () => {
      cancelled = true
    }
  }, [isOpen, session?.user?.id, message, t])

  const handleCreateCollection = async (values: { name: string }) => {
    const userId = session?.user?.id
    setCreating(true)
    try {
      const response = await createCollection(values.name)
      if (response.success) {
        message.success(t('createSuccess'))
        form.resetFields()
        setShowCreateForm(false)
        if (userId) {
          const userCollections = await fetchUserCollections(userId)
          setCollections(userCollections)
        }
      } else {
        message.error(response.message || t('createError'))
      }
    } catch (error: unknown) {
      console.error('Error creating collection:', error)
      message.error(t('createError'))
    } finally {
      setCreating(false)
    }
  }

  const handleSaveToCollection = async (collectionId: string) => {
    setSaving(collectionId)
    try {
      const response = await savePatternToCollection(patternId, collectionId)
      if (response.success) {
        message.success(t('saveSuccess'))
        onSuccess?.()
        onClose()
      } else {
        message.error(response.message || t('saveError'))
      }
    } catch (error: unknown) {
      console.error('Error saving to collection:', error)
      message.error(t('saveError'))
    } finally {
      setSaving(null)
    }
  }

  const handleClose = () => {
    if (showCreateForm) {
      form.resetFields()
    }
    setShowCreateForm(false)
    onClose()
  }

  return (
    <Modal
      title={
        <div className={styles.collectionsPopupTitle}>
          <FolderOutlined />
          {t('title')}
        </div>
      }
      open={isOpen}
      onCancel={handleClose}
      width={screens.md === false ? '95%' : 500}
      centered
      destroyOnHidden
      className={styles.collectionsPopup}
      footer={
        <div className={styles.collectionsPopupFooter}>
          {showCreateForm ? (
            <Form
              form={form}
              className={styles.collectionsPopupFooterForm}
              onFinish={handleCreateCollection}
            >
              <Form.Item name="name" rules={[{ required: true, message: t('nameRequired') }]}>
                <Input placeholder={t('collectionName')} disabled={creating} />
              </Form.Item>
              <Row gutter={5}>
                <Col span={16}>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={creating}
                      icon={<CheckOutlined />}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item>
                    <Button
                      onClick={() => {
                        setShowCreateForm(false)
                        form.resetFields()
                      }}
                      disabled={creating}
                      icon={<CloseOutlined />}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          ) : (
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              className={styles.collectionsPopupFooterBtn}
              onClick={() => setShowCreateForm(true)}
            >
              {t('createNewCollection')}
            </Button>
          )}
        </div>
      }
    >
      <div>{t('description', { patternName: patternName || t('thisPattern') })}:</div>
      {collections.length > 0 ? (
        <List
          loading={loading}
          className={styles.collectionsPopupItems}
          dataSource={collections}
          renderItem={(collection) => (
            <List.Item
              className={
                saving === collection.id
                  ? styles.collectionsPopupItemSaving
                  : styles.collectionsPopupItem
              }
              onClick={() => {
                if (saving !== collection.id) {
                  void handleSaveToCollection(collection.id)
                }
              }}
            >
              <List.Item.Meta
                avatar={
                  saving === collection.id ? (
                    <Spin size="small" />
                  ) : (
                    <FolderOutlined className={styles.collectionsPopupFolderIcon} />
                  )
                }
                title={<span className={styles.collectionsPopupItemName}>{collection.name}</span>}
              />
            </List.Item>
          )}
        />
      ) : (
        <Empty description={t('noCollections')} image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
    </Modal>
  )
}

export default CollectionPopup

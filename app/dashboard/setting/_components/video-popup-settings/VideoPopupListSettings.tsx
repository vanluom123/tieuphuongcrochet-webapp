'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { Button, Form, Input, Modal, Popconfirm, Spin, Switch, Tag } from 'antd'
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import { useTranslations } from 'next-intl'

import { notification } from '@/app/lib/notify'
import {
  deleteVideoPopup,
  fetchVideoPopupsAdmin,
  updateVideoPopup,
} from '@/app/lib/services/videoPopupService'

import {
  createEmptyClip,
  removeVideoPopupById,
  toPopupFormValues,
  upsertVideoPopup,
} from './videoPopupEditor.helpers'
import { saveVideoPopup } from './videoPopupEditorSync'

import type { VideoPopup } from '@/app/lib/types'
import type { PopupFormValues } from './videoPopupEditor.helpers'

import styles from './VideoPopupListSettings.module.scss'

const ClipEditorRow = dynamic(() => import('./ClipEditorRow'), { ssr: false })

const PLUS_ICON = <PlusOutlined />
const EDIT_ICON = <EditOutlined />
const DELETE_ICON = <DeleteOutlined />

export default function VideoPopupListSettings() {
  const t = useTranslations('VideoPopupList')
  const [form] = Form.useForm<PopupFormValues>()
  const [lists, setLists] = useState<VideoPopup[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<VideoPopup | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const data = await fetchVideoPopupsAdmin()
        if (!cancelled) setLists(data)
      } catch (error: unknown) {
        if (!cancelled) {
          notification.error({
            message: t('load_error'),
            description: error instanceof Error ? error.message : undefined,
          })
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [t])

  useEffect(() => {
    if (!modalOpen) return
    form.setFieldsValue(toPopupFormValues(editingItem))
  }, [modalOpen, editingItem, form])

  const openCreate = useCallback(() => {
    setEditingItem(null)
    setModalOpen(true)
  }, [])

  const openEdit = useCallback((item: VideoPopup) => {
    setEditingItem(item)
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setEditingItem(null)
  }, [])

  const handleToggleActive = useCallback(
    async (item: VideoPopup, active: boolean) => {
      if (!item.id) return
      setTogglingId(item.id)
      try {
        const updated = await updateVideoPopup(item.id, {
          title: item.title,
          active,
          clips: item.clips,
        })
        setLists((current) => current.map((entry) => (entry.id === updated.id ? updated : entry)))
        notification.success({ message: t('update_success') })
      } catch (error: unknown) {
        notification.error({
          message: t('save_error'),
          description: error instanceof Error ? error.message : undefined,
        })
      } finally {
        setTogglingId(null)
      }
    },
    [t],
  )

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteVideoPopup(id)
        setLists((current) => removeVideoPopupById(current, id))
        notification.success({ message: t('delete_success') })
      } catch (error: unknown) {
        notification.error({
          message: t('delete_error'),
          description: error instanceof Error ? error.message : undefined,
        })
      }
    },
    [t],
  )

  const editingId = editingItem?.id

  const handleFinish = useCallback(
    async (values: PopupFormValues) => {
      setSaving(true)
      try {
        const { saved, isUpdate } = await saveVideoPopup(
          values,
          t('video_upload_failed'),
          editingId,
        )
        setLists((current) => upsertVideoPopup(current, saved, isUpdate))
        notification.success({ message: t(isUpdate ? 'update_success' : 'create_success') })
        closeModal()
      } catch (error: unknown) {
        notification.error({
          message: t('save_error'),
          description: error instanceof Error ? error.message : undefined,
        })
      } finally {
        setSaving(false)
      }
    },
    [closeModal, editingId, t],
  )

  const handleModalOk = useCallback(() => {
    form.submit()
  }, [form])

  const titleRules = useMemo(
    () => [{ required: true, whitespace: true, message: t('title_required') }],
    [t],
  )

  const clipsRules = useMemo(
    () => [
      {
        validator: async (_rule: unknown, value: unknown) => {
          if (!Array.isArray(value) || value.length === 0) {
            return Promise.reject(new Error(t('clips_required')))
          }
        },
      },
    ],
    [t],
  )

  return (
    <Spin spinning={loading}>
      <div className={styles.settings}>
        <div className={styles.toolbar}>
          <Button type="primary" icon={PLUS_ICON} onClick={openCreate}>
            {t('add')}
          </Button>
        </div>

        {lists.length === 0 ? (
          <p className={styles.empty}>{t('empty')}</p>
        ) : (
          <div className={styles.list}>
            {lists.map((item) => (
              <section className={styles.card} key={item.id ?? item.title}>
                <div className={styles.cardMeta}>
                  <h3 className={styles.cardTitle}>{item.title}</h3>
                  <div className={styles.cardSub}>
                    <Tag color={item.active ? 'green' : 'default'}>
                      {item.active ? t('active') : t('inactive')}
                    </Tag>
                    <span>{t('clips_count', { count: item.clips?.length ?? 0 })}</span>
                  </div>
                </div>
                <div className={styles.cardActions}>
                  <Switch
                    aria-label={t('active')}
                    checked={item.active}
                    loading={togglingId === item.id}
                    onChange={(checked) => handleToggleActive(item, checked)}
                  />
                  <Button
                    icon={EDIT_ICON}
                    aria-label={t('edit')}
                    title={t('edit')}
                    onClick={() => openEdit(item)}
                  />
                  <Popconfirm
                    title={t('delete_list_confirm')}
                    okText={t('confirm_yes')}
                    cancelText={t('confirm_no')}
                    onConfirm={() => {
                      if (item.id) void handleDelete(item.id)
                    }}
                  >
                    <Button
                      danger
                      icon={DELETE_ICON}
                      aria-label={t('remove_list')}
                      title={t('remove_list')}
                    />
                  </Popconfirm>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editingItem ? t('edit') : t('add')}
        onCancel={closeModal}
        onOk={handleModalOk}
        okText={t('save')}
        cancelText={t('cancel')}
        confirmLoading={saving}
        maskClosable={false}
        destroyOnHidden
        width={720}
      >
        <Form form={form} layout="vertical" className={styles.modalForm} onFinish={handleFinish}>
          <Form.Item name="title" label={t('name')} rules={titleRules}>
            <Input />
          </Form.Item>

          <Form.Item name="active" label={t('active')} valuePropName="checked">
            <Switch />
          </Form.Item>

          <Form.Item label={t('clips')} required>
            <p className={styles.hint}>{t('order_hint')}</p>
            <Form.List name="clips" rules={clipsRules}>
              {(fields, { add, remove, move }, { errors }) => (
                <>
                  {fields.map((field, index) => (
                    <ClipEditorRow
                      key={field.key}
                      fieldName={field.name}
                      index={index}
                      total={fields.length}
                      form={form}
                      onMove={move}
                      onRemove={remove}
                    />
                  ))}
                  <Button icon={PLUS_ICON} onClick={() => add(createEmptyClip())}>
                    {t('add_clip')}
                  </Button>
                  <Form.ErrorList errors={errors} />
                </>
              )}
            </Form.List>
          </Form.Item>
        </Form>
      </Modal>
    </Spin>
  )
}

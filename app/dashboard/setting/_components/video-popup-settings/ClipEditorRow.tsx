'use client'

import { memo, useCallback, useMemo } from 'react'
import { Button, Form, Input, Segmented, Space, Upload } from 'antd'
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DeleteOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import { useTranslations } from 'next-intl'

import {
  isSafeCtaUrl,
  isSafeVideoUrl,
} from '@/app/components/features/video-popup/videoPopup.utils'
import { VIDEO_UPLOAD } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'

import ClipMediaPreview from './ClipMediaPreview'
import { resolveFileDisplayName } from './videoPopupEditor.helpers'

import type { FormInstance } from 'antd'
import type { ClipFormValue, ClipSourceType, PopupFormValues } from './videoPopupEditor.helpers'

import styles from './VideoPopupListSettings.module.scss'

const ACCEPTED_VIDEO_MIME_TYPES = VIDEO_UPLOAD.MIME_TYPES.join(',')
const ALLOWED_VIDEO_MIME_TYPES = new Set<string>(VIDEO_UPLOAD.MIME_TYPES)
const ARROW_UP_ICON = <ArrowUpOutlined />
const ARROW_DOWN_ICON = <ArrowDownOutlined />
const DELETE_ICON = <DeleteOutlined />
const UPLOAD_ICON = <UploadOutlined />

export interface ClipEditorRowProps {
  fieldName: number
  index: number
  total: number
  form: FormInstance<PopupFormValues>
  onMove: (from: number, to: number) => void
  onRemove: (index: number) => void
}

function ClipEditorRow({ fieldName, index, total, form, onMove, onRemove }: ClipEditorRowProps) {
  const t = useTranslations('VideoPopupList')
  const clip = Form.useWatch(['clips', fieldName], form)
  const sourceType: ClipSourceType = clip?.sourceType ?? 'upload'
  const fileName = resolveFileDisplayName(clip)
  const safePreviewUrl = isSafeVideoUrl(clip?.videoUrl ?? '') ? clip?.videoUrl?.trim() : undefined

  const handleSourceChange = useCallback(
    (nextValue: string | number) => {
      if (nextValue === 'url') {
        form.setFieldValue(['clips', fieldName, 'file'], undefined)
        form.setFieldValue(['clips', fieldName, 'videoFileName'], undefined)
        return
      }
      form.setFieldValue(['clips', fieldName, 'videoUrl'], '')
    },
    [fieldName, form],
  )

  const handleBeforeUpload = useCallback(
    (file: File) => {
      if (!ALLOWED_VIDEO_MIME_TYPES.has(file.type) || file.size > VIDEO_UPLOAD.MAX_BYTES) {
        notification.error({ message: t('video_invalid') })
        return false
      }
      form.setFieldValue(['clips', fieldName, 'file'], file)
      form.validateFields([['clips', fieldName, 'videoFileName']]).catch(() => undefined)
      return false
    },
    [fieldName, form, t],
  )

  const sourceOptions = useMemo(
    () => [
      { label: t('source_upload'), value: 'upload' },
      { label: t('source_url'), value: 'url' },
    ],
    [t],
  )

  const videoFileRules = useMemo(
    () => [
      {
        validator: async () => {
          const current = form.getFieldValue(['clips', fieldName]) as ClipFormValue | undefined
          if (!current?.file && !current?.videoUrl) {
            return Promise.reject(new Error(t('video_required')))
          }
        },
      },
    ],
    [fieldName, form, t],
  )

  const videoUrlRules = useMemo(
    () => [
      {
        validator: async (_rule: unknown, value: string | undefined) => {
          const trimmed = (value ?? '').trim()
          if (!trimmed) {
            return Promise.reject(new Error(t('video_required')))
          }
          if (!isSafeVideoUrl(trimmed)) {
            return Promise.reject(new Error(t('video_url_invalid')))
          }
        },
      },
    ],
    [t],
  )

  const ctaUrlRules = useMemo(
    () => [
      {
        validator: async (_rule: unknown, value: string | undefined) => {
          const trimmed = (value ?? '').trim()
          if (trimmed && !isSafeCtaUrl(trimmed)) {
            return Promise.reject(new Error(t('cta_url_invalid')))
          }
        },
      },
    ],
    [t],
  )

  return (
    <div className={styles.clip}>
      <div className={styles.clipBar}>
        <span className={styles.clipIndex}>#{String(index + 1).padStart(2, '0')}</span>
        <Form.Item name={[fieldName, 'sourceType']} noStyle>
          <Segmented
            size="small"
            className={styles.sourceSegmented}
            aria-label={t('clips')}
            options={sourceOptions}
            onChange={handleSourceChange}
          />
        </Form.Item>
        <Space className={styles.clipActions}>
          <Button
            aria-label={t('move_up')}
            title={t('move_up')}
            icon={ARROW_UP_ICON}
            disabled={index === 0}
            onClick={() => onMove(index, index - 1)}
          />
          <Button
            aria-label={t('move_down')}
            title={t('move_down')}
            icon={ARROW_DOWN_ICON}
            disabled={index === total - 1}
            onClick={() => onMove(index, index + 1)}
          />
          <Button
            danger
            aria-label={t('remove_clip')}
            title={t('remove_clip')}
            icon={DELETE_ICON}
            onClick={() => onRemove(index)}
          />
        </Space>
      </div>

      {sourceType === 'upload' ? (
        <>
          <div className={styles.uploadRow}>
            <Upload
              maxCount={1}
              showUploadList={false}
              accept={ACCEPTED_VIDEO_MIME_TYPES}
              beforeUpload={handleBeforeUpload}
            >
              <Button icon={UPLOAD_ICON}>{t('choose_file')}</Button>
            </Upload>
            {fileName ? (
              <span className={styles.fileBadge} title={fileName}>
                <span className={styles.fileName}>{fileName}</span>
              </span>
            ) : null}
          </div>

          <Form.Item
            name={[fieldName, 'videoFileName']}
            className={styles.fieldItem}
            rules={videoFileRules}
          >
            <input type="hidden" />
          </Form.Item>
        </>
      ) : (
        <Form.Item
          name={[fieldName, 'videoUrl']}
          className={styles.fieldItem}
          rules={videoUrlRules}
        >
          <Input placeholder={t('video_url_placeholder')} aria-label={t('video_url')} />
        </Form.Item>
      )}

      <ClipMediaPreview file={clip?.file} videoUrl={safePreviewUrl} />

      <div className={styles.metaFields}>
        <Form.Item name={[fieldName, 'ctaUrl']} className={styles.fieldItem} rules={ctaUrlRules}>
          <Input placeholder={t('cta_url')} aria-label={t('cta_url')} />
        </Form.Item>

        <Form.Item name={[fieldName, 'label']} className={styles.fieldItem}>
          <Input placeholder={t('clip_label')} aria-label={t('clip_label')} />
        </Form.Item>
      </div>
    </div>
  )
}

export default memo(ClipEditorRow)

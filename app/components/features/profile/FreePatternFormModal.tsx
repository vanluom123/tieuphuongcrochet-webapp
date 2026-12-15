'use client'

import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

import { Col, Flex, Form, Input, Modal, Row, Spin, TreeSelect } from 'antd'
import { useTranslations } from 'next-intl'

import FreePatternDraftBar from '@/app/components/features/patterns/draft/FreePatternDraftBar'
import { useFreePatternDraft } from '@/app/components/features/patterns/draft/useFreePatternDraft'
import FreePatternStatus from '@/app/components/features/patterns/TranslationStatusTag'
import UploadFiles from '@/app/components/ui/file-upload'
import { TRANSLATION_STATUS } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { fetchCategories } from '@/app/lib/services/categoryService'
import {
  createUpdateFreePattern,
  fetchFreePatternDetail,
} from '@/app/lib/services/freePatternService'
import { uploadMultipleImagesToServer } from '@/app/lib/utils'

import type { Category, FileUpload, Pattern, TranslationStatus } from '@/app/lib/types'
import type { UploadFile } from 'antd/es/upload'
import type { DataNode } from 'rc-tree-select/lib/interface'

const { TextArea } = Input
const { Item } = Form

const EDITOR_LOADING = <div>Loading editor...</div>

const CustomEditor = dynamic(() => import('@/app/components/ui/rich-text-editor'), {
  ssr: false,
  loading: () => EDITOR_LOADING,
})

const STATUS_OPTIONS: TranslationStatus[] = [
  { label: 'NONE', value: 'NONE' },
  { label: 'PENDING', value: 'PENDING' },
  { label: 'SUCCESS', value: 'SUCCESS' },
]

const EMPTY_FILES: FileUpload[] = []

interface FreePatternFormProps {
  modalData: {
    open: boolean
    id: string
  }
  setModalData: (modalData: { open: boolean; id: string }) => void
  onRefreshData: () => void
  draftUserId?: string
}

type FreePatternModalValues = Omit<Pattern, 'category'> & { is_home?: boolean }

const INITIAL_MODAL_VALUES: Partial<FreePatternModalValues> = {
  status: TRANSLATION_STATUS.NONE,
}

const createInitialPatternState = (): { pattern: Pattern; editorContent: string } => ({
  pattern: { name: '', src: '', images: [], files: [] },
  editorContent: '',
})

const FreePatternFormModal = ({
  modalData,
  setModalData,
  onRefreshData,
  draftUserId,
}: FreePatternFormProps) => {
  const [form] = Form.useForm<FreePatternModalValues>()
  const t = useTranslations('FreePattern')

  const [categories, setCategories] = useState<Category[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadedPatternId, setLoadedPatternId] = useState<string | null>(null)
  const [patternState, setPatternState] = useState(createInitialPatternState)

  const handleDraftRestore = useCallback(
    ({
      images,
      files,
      content,
    }: {
      images: FileUpload[]
      files: FileUpload[]
      content: string
    }) => {
      setPatternState((prev) => ({
        ...prev,
        pattern: {
          ...prev.pattern,
          images,
          files,
        },
        editorContent: content,
      }))
    },
    [],
  )

  const handleDraftReset = useCallback(() => {
    setPatternState(createInitialPatternState())
    notification.success({
      message: t('Draft.discardSuccess'),
    })
  }, [t])

  const {
    draftStatus,
    editorRevision,
    notifyFieldsChanged,
    notifyFilesChanged,
    notifyEditorChanged,
    flushDraft,
    clearDraft,
    discardDraft,
  } = useFreePatternDraft({
    scope: 'profile',
    userId: draftUserId,
    enabled: modalData.open && !modalData.id,
    form,
    onRestoreFiles: handleDraftRestore,
    onResetFiles: handleDraftReset,
  })

  const fetchId = modalData.open && modalData.id ? modalData.id : null
  const isFetching = fetchId !== null && loadedPatternId !== fetchId
  const loading = isSubmitting || isFetching
  const hasCategories = categories.length > 0

  useEffect(() => {
    if (!modalData.open || hasCategories) return

    let cancelled = false
    fetchCategories().then((data) => {
      if (!cancelled) {
        setCategories(data as Category[])
      }
    })
    return () => {
      cancelled = true
    }
  }, [modalData.open, hasCategories])

  useEffect(() => {
    if (!fetchId) return

    let cancelled = false
    fetchFreePatternDetail(fetchId)
      .then((pattern) => {
        if (cancelled) return
        const newPattern: FreePatternModalValues = {
          ...pattern,
          category_id: pattern.category?.id !== undefined ? String(pattern.category.id) : undefined,
          is_home: pattern.home,
          status: pattern.status || TRANSLATION_STATUS.NONE,
        }
        form.setFieldsValue(newPattern)
        setPatternState({
          pattern,
          editorContent: pattern.content || '',
        })
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedPatternId(fetchId)
        }
      })

    return () => {
      cancelled = true
    }
  }, [fetchId, form])

  const resetModalState = useCallback(() => {
    form.resetFields()
    setPatternState(createInitialPatternState())
    setLoadedPatternId(null)
  }, [form])

  const closeModalUi = useCallback(() => {
    resetModalState()
    setModalData({ open: false, id: '' })
  }, [resetModalState, setModalData])

  const onHandleCancel = useCallback(async () => {
    if (!modalData.id) {
      await flushDraft()
    }
    closeModalUi()
  }, [closeModalUi, flushDraft, modalData.id])

  const onSubmitForm = async (values: FreePatternModalValues) => {
    setIsSubmitting(true)

    let sendData: Pattern = {
      ...values,
      src: values.src ?? '',
      home: values.home || false,
    }
    if (modalData.id) {
      sendData = {
        ...sendData,
        id: modalData.id,
      }
    }

    try {
      const categoryName = categories.find((ct) => ct.key === sendData.category_id)?.name
      const [uploadedImages, uploadedFiles] = await Promise.all([
        uploadMultipleImagesToServer(sendData.images, 'free-pattern', categoryName),
        uploadMultipleImagesToServer(sendData.files, 'free-pattern', categoryName),
      ])

      sendData.images = uploadedImages
      sendData.files = uploadedFiles

      const res = await createUpdateFreePattern(sendData)
      if (res.success) {
        const action = sendData.id ? 'Update' : 'Create'
        notification.success({
          message: 'Success',
          description: `${action} free pattern successfully`,
        })
        if (!modalData.id) {
          await clearDraft()
        }
        closeModalUi()
        onRefreshData()
      } else {
        notification.error({
          message: 'Failed',
          description: res.message || 'An unexpected error occurred',
        })
      }
    } catch (error: unknown) {
      notification.error({
        message: 'Save failed',
        description: error instanceof Error ? error.message : undefined,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleImagesChange = useCallback(
    (files: UploadFile[]) => {
      const nextFiles = files as FileUpload[]
      form.setFieldsValue({ images: nextFiles })
      notifyFilesChanged('images', nextFiles)
    },
    [form, notifyFilesChanged],
  )

  const handleFilesChange = useCallback(
    (files: FileUpload[]) => {
      form.setFieldsValue({ files })
      notifyFilesChanged('files', files)
    },
    [form, notifyFilesChanged],
  )

  const handleEditorBlur = useCallback(
    (content: string) => {
      if ((form.getFieldValue('content') ?? '') !== content) {
        form.setFieldsValue({ content })
      }
      notifyEditorChanged(content)
    },
    [form, notifyEditorChanged],
  )

  const onHandleOk = useCallback(() => {
    form.submit()
  }, [form])

  return (
    <Modal
      centered
      open={modalData.open}
      onOk={onHandleOk}
      onCancel={onHandleCancel}
      afterClose={resetModalState}
      destroyOnHidden
      confirmLoading={loading}
    >
      <Spin spinning={loading} tip={t('loading')}>
        <div className="crupattern-page">
          <Flex justify="center">
            <h1>{modalData.id ? t('updatePattern') : t('createPattern')}</h1>
          </Flex>
          {!modalData.id ? (
            <FreePatternDraftBar status={draftStatus} onDiscard={discardDraft} disabled={loading} />
          ) : null}
          <Form
            layout="vertical"
            name="cUPatternForm"
            form={form}
            initialValues={INITIAL_MODAL_VALUES}
            onValuesChange={notifyFieldsChanged}
            onFinish={onSubmitForm}
            className="form-wrap"
          >
            <Item
              name="images"
              label={t('Fields.images')}
              rules={[{ required: true, message: t('Fields.error_msg_required_images') }]}
            >
              <UploadFiles
                files={patternState.pattern.images || EMPTY_FILES}
                onChangeFile={handleImagesChange}
                isShowDirectory={false}
              />
            </Item>
            <Row gutter={48}>
              <Col xs={24} md={12}>
                <Item
                  name="name"
                  label={t('Fields.name')}
                  rules={[{ required: true, message: t('Fields.error_msg_required_name') }]}
                >
                  <Input placeholder={t('Fields.name')} />
                </Item>
              </Col>
              <Col md={12} xs={24}>
                <Item
                  name="author"
                  label={t('Fields.author')}
                  rules={[{ required: true, message: t('Fields.error_msg_required_author') }]}
                >
                  <Input placeholder={t('Fields.author')} />
                </Item>
              </Col>
            </Row>

            <Row gutter={48}>
              <Col md={12} xs={24}>
                <Item
                  name="category_id"
                  label={t('Fields.category')}
                  rules={[{ required: true, message: t('Fields.error_msg_required_category') }]}
                >
                  <TreeSelect treeData={categories as DataNode[]} />
                </Item>
              </Col>
            </Row>
            <Row gutter={48}>
              <Col xs={24} lg={12}>
                <Item name="status" label={t('Fields.status')}>
                  <FreePatternStatus options={STATUS_OPTIONS} />
                </Item>
              </Col>
            </Row>

            <Item name="description" label={t('Fields.description')}>
              <TextArea rows={4} placeholder={t('Fields.description')} />
            </Item>
            <Item name="files" label={t('Fields.files')}>
              <UploadFiles
                files={patternState.pattern.files || EMPTY_FILES}
                onChangeFile={handleFilesChange}
                defaultImageMode="normal"
              />
            </Item>
            <Item name="content" label={t('Fields.content')}>
              {modalData.open ? (
                <CustomEditor
                  key={`ckeditor-freepattern-modal-${modalData.id || 'create'}-${editorRevision}`}
                  initialData={patternState.editorContent}
                  onChange={notifyEditorChanged}
                  onBlur={handleEditorBlur}
                  page="free-pattern"
                />
              ) : null}
            </Item>
          </Form>
        </div>
      </Spin>
    </Modal>
  )
}

export default FreePatternFormModal

'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

import { Col, Flex, Form, Input, Modal, Row, Spin, TreeSelect } from 'antd'
import { useTranslations } from 'next-intl'

import DraftBar from '@/app/components/features/free-pattern-draft/DraftBar'
import { useFreePatternDraft } from '@/app/components/features/free-pattern-draft/useFreePatternDraft'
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

import type { ReactElement } from 'react'
import type { DataNode } from 'rc-tree-select/lib/interface'
import type { FormValues } from '@/app/components/features/free-pattern-draft/freePatternDraftStorage'
import type { Category, FileUpload, Pattern, TranslationStatus } from '@/app/lib/types'

const { TextArea } = Input
const { Item } = Form

const CustomEditor = dynamic(() => import('@/app/components/ui/rich-text-editor'), {
  ssr: false,
  loading: () => <div>Loading editor...</div>,
})

const STATUS_OPTIONS: TranslationStatus[] = [
  { label: 'NONE', value: 'NONE' },
  { label: 'PENDING', value: 'PENDING' },
  { label: 'SUCCESS', value: 'SUCCESS' },
]

const EMPTY_FILES: FileUpload[] = []

interface FreePatternFormProps {
  draftOwnerId?: string
  modalData: {
    open: boolean
    id: string
  }
  setModalData: (modalData: { open: boolean; id: string }) => void
  onRefreshData: () => void
}

const initialPatternState: { pattern: Pattern; editorContent: string } = {
  pattern: { name: '', src: '', images: [], files: [] },
  editorContent: '',
}

const FreePatternFormModal = ({
  modalData,
  setModalData,
  onRefreshData,
  draftOwnerId,
}: FreePatternFormProps): ReactElement => {
  const [form] = Form.useForm<FormValues>()
  const t = useTranslations('FreePattern')

  const [categories, setCategories] = useState<Category[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadedPatternId, setLoadedPatternId] = useState<string | null>(null)
  const [patternState, setPatternState] = useState(initialPatternState)
  const [leaving, setLeaving] = useState(false)
  const draftKey =
    draftOwnerId && !modalData.id ? `free-pattern:create:profile:${draftOwnerId}` : undefined
  const draft = useFreePatternDraft(draftKey, form, (values) => {
    form.setFieldsValue(values)
    setPatternState({ pattern: values, editorContent: values.content ?? '' })
  })

  const fetchId = modalData.open && modalData.id ? modalData.id : null
  const isFetching = fetchId !== null && loadedPatternId !== fetchId
  const loading = isSubmitting || isFetching || draft.status === 'loading'
  const formLocked = loading || Boolean(draft.pending) || leaving

  useEffect(() => {
    if (!modalData.open || categories.length > 0) return

    let cancelled = false
    fetchCategories().then((data) => {
      if (!cancelled) {
        setCategories(data as Category[])
      }
    })
    return () => {
      cancelled = true
    }
  }, [modalData.open, categories.length])

  useEffect(() => {
    if (!fetchId) return

    let cancelled = false
    fetchFreePatternDetail(fetchId)
      .then((pattern) => {
        if (cancelled) return
        const newPattern = {
          ...pattern,
          category_id: pattern.category?.id == null ? undefined : String(pattern.category.id),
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

  const resetModalState = () => {
    form.resetFields()
    setPatternState(initialPatternState)
    setLoadedPatternId(null)
  }

  const closeModal = () => {
    setModalData({ open: false, id: '' })
  }

  const onHandleCancel = () => {
    if (isSubmitting || draft.pending || leaving) return
    if (draftKey && draft.status !== 'idle' && draft.status !== 'loading') {
      setLeaving(true)
      return
    }
    closeModal()
  }

  const onSubmitForm = async (values: FormValues) => {
    if (formLocked) return
    if (draftKey) void draft.flush()
    setIsSubmitting(true)

    let sendData = {
      ...values,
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
        if (draftKey && !(await draft.clear(true))) {
          notification.warning({ message: t('Draft.cleanup') })
        }
        const action = sendData.id ? 'Update' : 'Create'
        notification.success({
          message: 'Success',
          description: `${action} free pattern successfully`,
        })
        closeModal()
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

  return (
    <Modal
      centered
      open={modalData.open}
      onOk={() => form.submit()}
      okButtonProps={{ disabled: formLocked }}
      cancelButtonProps={{ disabled: isSubmitting }}
      closable={!isSubmitting}
      keyboard={!isSubmitting && !draft.pending && !leaving}
      maskClosable={!isSubmitting}
      onCancel={onHandleCancel}
      destroyOnHidden
      confirmLoading={loading}
    >
      <Spin spinning={loading} tip={t('loading')}>
        <div className="crupattern-page">
          <Flex justify="center">
            <h1>{modalData.id ? t('updatePattern') : t('createPattern')}</h1>
          </Flex>
          {draftKey && (
            <DraftBar
              draft={draft}
              leaving={leaving}
              disabled={loading}
              onExit={closeModal}
              onStay={() => setLeaving(false)}
              onReset={resetModalState}
            />
          )}
          <Form
            inert={formLocked}
            onValuesChange={draftKey ? () => draft.change() : undefined}
            layout="vertical"
            name="cUPatternForm"
            form={form}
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
                onChangeFile={(files) => {
                  form.setFieldsValue({ images: files })
                  draft.change(true)
                }}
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
                  <FreePatternStatus value={patternState.pattern.status} options={STATUS_OPTIONS} />
                </Item>
              </Col>
            </Row>

            <Item name="description" label={t('Fields.description')}>
              <TextArea rows={4} placeholder={t('Fields.description')} />
            </Item>
            <Item name="files" label={t('Fields.files')}>
              <UploadFiles
                files={patternState.pattern.files || EMPTY_FILES}
                onChangeFile={(files: FileUpload[]) => {
                  form.setFieldsValue({ files })
                  draft.change(true)
                }}
                defaultImageMode="normal"
              />
            </Item>
            <Item
              name="content"
              label={t('Fields.content')}
              trigger={draftKey ? 'onContentChange' : 'onChange'}
            >
              {modalData.open ? (
                <CustomEditor
                  key="ckeditor-freepattern-form-use"
                  initialData={patternState.editorContent}
                  onBlur={
                    draftKey
                      ? undefined
                      : (_, editor) => {
                          const content = editor.getData()
                          form.setFieldsValue({ content })
                          setPatternState((prevState) => ({ ...prevState, editorContent: content }))
                        }
                  }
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

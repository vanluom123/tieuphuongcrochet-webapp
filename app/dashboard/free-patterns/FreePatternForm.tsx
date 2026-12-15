'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { Button, Col, Flex, Form, Input, Row, Spin, Switch, TreeSelect } from 'antd'
import { useTranslations } from 'next-intl'

import FreePatternDraftBar from '@/app/components/features/patterns/draft/FreePatternDraftBar'
import { useFreePatternDraft } from '@/app/components/features/patterns/draft/useFreePatternDraft'
import FreePatternStatus from '@/app/components/features/patterns/TranslationStatusTag'
import UploadFiles from '@/app/components/ui/file-upload'
import { ROUTE_PATH, TRANSLATION_STATUS } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { fetchCategories } from '@/app/lib/services/categoryService'
import {
  createUpdateFreePattern,
  fetchFreePatternDetail,
} from '@/app/lib/services/freePatternService'
import { uploadMultipleImagesToServer } from '@/app/lib/utils'

import { useEntityFormSubmit } from '../_hooks/useEntityFormSubmit'

import type { DataNode } from 'rc-tree-select/lib/interface'
import type { Category, FileUpload, Pattern, TranslationStatus } from '@/app/lib/types'

const CustomEditor = dynamic(() => import('@/app/components/ui/rich-text-editor'), { ssr: false })

const { TextArea } = Input
const { Item } = Form

const EMPTY_FILES: FileUpload[] = []
const createEmptyPattern = (): Pattern => ({ name: '', src: '', images: [], files: [] })
const STATUS_OPTIONS: TranslationStatus[] = [
  { label: 'NONE', value: 'NONE' },
  { label: 'PENDING', value: 'PENDING' },
  { label: 'SUCCESS', value: 'SUCCESS' },
]

interface FreePatternFormProps {
  params?: {
    id: string
  }
  draftUserId?: string
}

type FreePatternFormValues = Omit<Pattern, 'category'> & { is_home?: boolean }

const INITIAL_FORM_VALUES: Partial<FreePatternFormValues> = {
  status: TRANSLATION_STATUS.NONE,
  is_home: false,
}

interface FreePatternFormState {
  loading: boolean
  pattern: Pattern
  editorContent: string
}

const FreePatternForm = ({ params, draftUserId }: FreePatternFormProps) => {
  const [form] = Form.useForm<FreePatternFormValues>()
  const t = useTranslations('FreePattern')
  const entityId = params?.id

  const [categories, setCategories] = useState<Category[]>([])
  const [state, setState] = useState<FreePatternFormState>(() => ({
    loading: Boolean(entityId),
    pattern: createEmptyPattern(),
    editorContent: '',
  }))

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
      setState((prev) => ({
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
    setState({
      loading: false,
      pattern: createEmptyPattern(),
      editorContent: '',
    })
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
    scope: 'dashboard',
    userId: draftUserId,
    enabled: !entityId,
    form,
    onRestoreFiles: handleDraftRestore,
    onResetFiles: handleDraftReset,
  })

  useEffect(() => {
    let cancelled = false

    if (!entityId) {
      fetchCategories()
        .then((data) => {
          if (!cancelled) setCategories(data as Category[])
        })
        .catch((error: unknown) => {
          console.error('Error fetching categories:', error)
        })
      return () => {
        cancelled = true
      }
    }

    Promise.all([fetchCategories(), fetchFreePatternDetail(entityId)])
      .then(([categoriesData, pattern]) => {
        if (cancelled) return
        const { category, ...restPattern } = pattern
        const newPattern: FreePatternFormValues = {
          ...restPattern,
          category_id: category?.id !== undefined ? String(category.id) : undefined,
          status: pattern.status || TRANSLATION_STATUS.NONE,
        }
        form.setFieldsValue(newPattern)
        setCategories(categoriesData as Category[])
        setState({
          loading: false,
          pattern,
          editorContent: pattern.content || '',
        })
      })
      .catch((error: unknown) => {
        console.error('Error loading free pattern form data:', error)
        if (!cancelled) setState((prev) => ({ ...prev, loading: false }))
      })

    return () => {
      cancelled = true
    }
  }, [entityId, form])

  const categoryNameByKey = useMemo(() => {
    const map = new Map<string, string>()
    for (const ct of categories) {
      if (ct.key !== undefined) {
        map.set(String(ct.key), ct.name)
      }
    }
    return map
  }, [categories])

  const preparePayload = useCallback(
    async (values: FreePatternFormValues, id?: string): Promise<Pattern> => {
      const categoryName = values.category_id
        ? categoryNameByKey.get(String(values.category_id))
        : undefined
      const [uploadedImages, uploadedFiles] = await Promise.all([
        uploadMultipleImagesToServer(values.images ?? [], 'free-pattern', categoryName),
        uploadMultipleImagesToServer(values.files ?? [], 'free-pattern', categoryName),
      ])
      return {
        ...values,
        ...(id ? { id } : {}),
        images: uploadedImages,
        files: uploadedFiles,
      }
    },
    [categoryNameByKey],
  )

  const handleSuccessReset = useCallback(() => {
    if (!entityId) {
      void clearDraft()
    }
    setState({
      loading: false,
      pattern: createEmptyPattern(),
      editorContent: '',
    })
  }, [clearDraft, entityId])

  const { isSubmitting, handleSubmit, handleCancel } = useEntityFormSubmit<
    FreePatternFormValues,
    Pattern
  >({
    form,
    entityId,
    entityLabel: 'free pattern',
    redirectPath: ROUTE_PATH.DASHBOARD_FREE_PATTERNS,
    fallbackErrorMessage: 'An unexpected error occurred',
    preparePayload,
    submitEntity: createUpdateFreePattern,
    onSuccessReset: handleSuccessReset,
  })

  const handleFormCancel = useCallback(async () => {
    if (!entityId) {
      await flushDraft()
    }
    handleCancel()
  }, [entityId, flushDraft, handleCancel])

  const handleImagesChange = useCallback(
    (files: FileUpload[]) => {
      form.setFieldsValue({ images: files })
      notifyFilesChanged('images', files)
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

  const isBusy = state.loading || isSubmitting

  return (
    <Spin spinning={isBusy} tip="Loading...">
      <div className="crupattern-page">
        <Flex justify="center">
          <h1>{entityId ? t('updatePattern') : t('createPattern')}</h1>
        </Flex>
        {!entityId ? (
          <FreePatternDraftBar status={draftStatus} onDiscard={discardDraft} disabled={isBusy} />
        ) : null}
        <Form
          layout="vertical"
          name="cUPatternForm"
          form={form}
          initialValues={INITIAL_FORM_VALUES}
          onValuesChange={notifyFieldsChanged}
          onFinish={handleSubmit}
          className="form-wrap"
        >
          <Item
            name="images"
            label={t('Fields.images')}
            rules={[{ required: true, message: t('Fields.error_msg_required_images') }]}
          >
            <UploadFiles
              files={state.pattern.images || EMPTY_FILES}
              onChangeFile={handleImagesChange}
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

            <Col md={12} xs={24}>
              <Item name="is_home" label={t('Fields.is_home')} valuePropName="checked">
                <Switch />
              </Item>
            </Col>
          </Row>
          <Row gutter={48}>
            <Col xs={24} lg={12}>
              <Item name="status" label={t('Fields.status')}>
                <FreePatternStatus options={STATUS_OPTIONS} />
              </Item>
            </Col>
            <Col xs={24} lg={12}>
              <Item name="link" label={t('Fields.link')}>
                <Input placeholder={t('Fields.link')} />
              </Item>
            </Col>
          </Row>

          <Item name="description" label={t('Fields.description')}>
            <TextArea rows={4} placeholder={t('Fields.description')} />
          </Item>
          <Item name="files" label={t('Fields.files')}>
            <UploadFiles
              files={state.pattern.files || EMPTY_FILES}
              onChangeFile={handleFilesChange}
              defaultImageMode="normal"
            />
          </Item>
          <Item name="content" label={t('Fields.content')}>
            <CustomEditor
              key={`editor-form-free-pattern-${entityId ?? 'create'}-${editorRevision}`}
              initialData={state.editorContent}
              onChange={notifyEditorChanged}
              onBlur={handleEditorBlur}
              page="free-pattern"
            />
          </Item>
          <Flex justify="center" gap={10} wrap="wrap">
            <Button className="btn-form" type="primary" htmlType="submit" disabled={isBusy}>
              {t('Btn.submit')}
            </Button>
            <Button className="btn-form" onClick={handleFormCancel} disabled={isBusy}>
              {t('Btn.cancel')}
            </Button>
          </Flex>
        </Form>
      </div>
    </Spin>
  )
}

export default FreePatternForm

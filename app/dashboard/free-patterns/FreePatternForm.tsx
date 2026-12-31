'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'

import { Button, Col, Flex, Form, Input, Row, Spin, Switch, TreeSelect } from 'antd'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import DraftBar from '@/app/components/features/free-pattern-draft/DraftBar'
import { useFreePatternDraft } from '@/app/components/features/free-pattern-draft/useFreePatternDraft'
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
import type { FormValues as FreePatternFormValues } from '@/app/components/features/free-pattern-draft/freePatternDraftStorage'
import type { Category, FileUpload, Pattern, TranslationStatus } from '@/app/lib/types'

const CustomEditor = dynamic(() => import('@/app/components/ui/rich-text-editor'), { ssr: false })

const { TextArea } = Input
const { Item } = Form

const EMPTY_FILES: FileUpload[] = []
const EMPTY_PATTERN: Pattern = { name: '', src: '', images: [], files: [] }
const STATUS_OPTIONS: TranslationStatus[] = [
  { label: 'NONE', value: 'NONE' },
  { label: 'PENDING', value: 'PENDING' },
  { label: 'SUCCESS', value: 'SUCCESS' },
]

interface FreePatternFormProps {
  params?: {
    id: string
  }
}

interface FreePatternFormState {
  loading: boolean
  pattern: Pattern
  editorContent: string
}

const FreePatternForm = (props: FreePatternFormProps) => {
  const { data, status } = useSession()
  if (props.params?.id) return <PatternEditor {...props} />
  if (status === 'loading') return <Spin />
  const userId = data?.user?.id
  return (
    <PatternEditor
      key={userId}
      draftKey={userId ? `free-pattern:create:dashboard:${userId}` : undefined}
    />
  )
}

const PatternEditor = ({ params, draftKey }: FreePatternFormProps & { draftKey?: string }) => {
  const [form] = Form.useForm<FreePatternFormValues>()
  const t = useTranslations('FreePattern')
  const entityId = params?.id
  const [leaving, setLeaving] = useState(false)

  const [categories, setCategories] = useState<Category[]>([])
  const [state, setState] = useState<FreePatternFormState>(() => ({
    loading: Boolean(entityId),
    pattern: EMPTY_PATTERN,
    editorContent: '',
  }))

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

  const draft = useFreePatternDraft(draftKey, form, (values) => {
    form.setFieldsValue(values)
    setState({ loading: false, pattern: values, editorContent: values.content ?? '' })
  })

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
    setState({
      loading: false,
      pattern: EMPTY_PATTERN,
      editorContent: '',
    })
  }, [])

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
    submitEntity: async (payload) => {
      const result = await createUpdateFreePattern(payload)
      if (result.success && draftKey && !(await draft.clear(true))) {
        notification.warning({ message: t('Draft.cleanup') })
      }
      return result
    },
    onSuccessReset: handleSuccessReset,
  })

  const handleImagesChange = useCallback(
    (files: FileUpload[]) => {
      form.setFieldsValue({ images: files })
      draft.change(true)
    },
    [form, draft],
  )

  const handleFilesChange = useCallback(
    (files: FileUpload[]) => {
      form.setFieldsValue({ files })
      draft.change(true)
    },
    [form, draft],
  )

  const handleEditorBlur = useCallback(
    (_event: unknown, editor: { getData: () => string }) => {
      const content = editor.getData()
      form.setFieldsValue({ content })
      setState((prev) => ({ ...prev, editorContent: content }))
    },
    [form],
  )

  const isBusy = state.loading || isSubmitting || draft.status === 'loading'
  const reset = () => {
    form.resetFields()
    handleSuccessReset()
  }

  return (
    <Spin spinning={isBusy} tip="Loading...">
      <div className="crupattern-page">
        <Flex justify="center">
          <h1>{entityId ? t('updatePattern') : t('createPattern')}</h1>
        </Flex>
        {!entityId &&
          (draftKey ? (
            <DraftBar
              draft={draft}
              leaving={leaving}
              disabled={isBusy}
              onStay={() => setLeaving(false)}
              onExit={handleCancel}
              onReset={reset}
            />
          ) : (
            <p role="alert">{t('Draft.unavailable')}</p>
          ))}
        <div inert={isBusy || Boolean(draft.pending) || leaving}>
          <Form
            layout="vertical"
            name="cUPatternForm"
            form={form}
            onValuesChange={draftKey ? () => draft.change() : undefined}
            onFinish={(values) => {
              if (draftKey) void draft.flush()
              return handleSubmit(values)
            }}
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
                <Item name="is_home" valuePropName="checked" label={t('Fields.is_home')}>
                  <Switch />
                </Item>
              </Col>
            </Row>
            <Row gutter={48}>
              <Col xs={24} lg={12}>
                <Item name="status" label={t('Fields.status')}>
                  <FreePatternStatus value={state.pattern.status} options={STATUS_OPTIONS} />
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
            <Item
              name="content"
              label={t('Fields.content')}
              trigger={draftKey ? 'onContentChange' : 'onChange'}
            >
              <CustomEditor
                key="editor-form-free-pattern"
                initialData={state.editorContent}
                onBlur={draftKey ? undefined : handleEditorBlur}
                page="free-pattern"
              />
            </Item>
            <Flex justify="center" gap={10} wrap="wrap">
              <Button className="btn-form" type="primary" htmlType="submit" disabled={isBusy}>
                {t('Btn.submit')}
              </Button>
              <Button
                className="btn-form"
                onClick={() =>
                  draftKey && draft.status !== 'idle' ? setLeaving(true) : handleCancel()
                }
                disabled={isBusy}
              >
                {t('Btn.cancel')}
              </Button>
            </Flex>
          </Form>
        </div>
      </div>
    </Spin>
  )
}

export default FreePatternForm

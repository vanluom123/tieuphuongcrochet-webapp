'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { Button, Col, Flex, Form, Input, Row, Select, Spin, Switch } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

import UploadFiles from '@/app/components/ui/file-upload'
import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchBlogCategories } from '@/app/lib/services/blogCategoryService'
import { createUpdatePost, fetchPostDetail } from '@/app/lib/services/blogsService'
import { uploadMultipleImagesToServer } from '@/app/lib/utils'

import { useEntityFormSubmit } from '../_hooks/useEntityFormSubmit'

import type { CSSProperties } from 'react'
import type { BlogCategory } from '@/app/lib/services/blogCategoryService'
import type { FileUpload, Post } from '@/app/lib/types'

const CustomEditor = dynamic(() => import('@/app/components/ui/rich-text-editor'), { ssr: false })
const BlogCategoryModal = dynamic(() => import('./BlogCategoryModal'), { ssr: false })

const { Item } = Form
const EMPTY_FILES: FileUpload[] = []
const EMPTY_POST = {} as Post
const TITLE_RULES = [{ required: true, message: 'Please enter post title' }]
const PLUS_ICON = <PlusOutlined />
const CATEGORY_FLEX_STYLE: CSSProperties = { width: '100%' }
const CATEGORY_ITEM_STYLE: CSSProperties = { flex: 1, marginBottom: 0 }

interface BlogFormProps {
  params?: {
    id: string
  }
}

type BlogFormValues = Post & { blogCategoryId?: string }

interface BlogFormState {
  loading: boolean
  post: Post
  editorContent: string
}

const BlogForm = ({ params }: BlogFormProps) => {
  const [form] = Form.useForm<BlogFormValues>()
  const entityId = params?.id

  const [state, setState] = useState<BlogFormState>(() => ({
    loading: Boolean(entityId),
    post: EMPTY_POST,
    editorContent: '',
  }))
  const [blogCategories, setBlogCategories] = useState<BlogCategory[]>([])
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)

  const loadCategories = useCallback(async () => {
    const categories = await fetchBlogCategories()
    setBlogCategories(categories)
  }, [])

  useEffect(() => {
    let cancelled = false

    if (!entityId) {
      fetchBlogCategories()
        .then((categories) => {
          if (!cancelled) setBlogCategories(categories)
        })
        .catch((error: unknown) => {
          console.error('Error fetching blog categories:', error)
        })
      return () => {
        cancelled = true
      }
    }

    Promise.all([fetchBlogCategories(), fetchPostDetail(entityId)])
      .then(([categories, data]) => {
        if (cancelled) return
        const newPost: BlogFormValues = {
          ...data,
          blogCategoryId: data.blogCategory?.id,
        }
        form.setFieldsValue(newPost)
        setBlogCategories(categories)
        setState({
          loading: false,
          post: newPost,
          editorContent: newPost.content || '',
        })
      })
      .catch((error: unknown) => {
        console.error('Error loading blog form data:', error)
        if (!cancelled) setState((prev) => ({ ...prev, loading: false }))
      })

    return () => {
      cancelled = true
    }
  }, [entityId, form])

  const preparePayload = useCallback(
    async (values: BlogFormValues, id?: string): Promise<BlogFormValues> => {
      const files = await uploadMultipleImagesToServer(values.files ?? [], 'blogs')
      return {
        ...values,
        ...(id ? { id } : {}),
        files,
      }
    },
    [],
  )

  const { isSubmitting, handleSubmit, handleCancel } = useEntityFormSubmit<
    BlogFormValues,
    BlogFormValues
  >({
    form,
    entityId,
    entityLabel: 'post',
    redirectPath: ROUTE_PATH.DASHBOARD_POSTS,
    preparePayload,
    submitEntity: createUpdatePost,
  })

  const handleCategoryDeleted = useCallback(
    (id: string) => {
      if (form.getFieldValue('blogCategoryId') === id) {
        form.setFieldsValue({ blogCategoryId: undefined })
      }
    },
    [form],
  )

  const handleFilesChange = useCallback(
    (files: FileUpload[]) => {
      form.setFieldsValue({ files })
    },
    [form],
  )

  const handleEditorBlur = useCallback(
    (content: string) => {
      if ((form.getFieldValue('content') ?? '') !== content) {
        form.setFieldsValue({ content })
      }
      setState((prev) =>
        prev.editorContent === content ? prev : { ...prev, editorContent: content },
      )
    },
    [form],
  )

  const handleOpenCategoryModal = useCallback(() => {
    setCategoryModalOpen(true)
  }, [])

  const handleCloseCategoryModal = useCallback(() => {
    setCategoryModalOpen(false)
  }, [])

  const categoryOptions = useMemo(
    () =>
      blogCategories.map((cat) => ({
        label: cat.name,
        value: cat.id,
      })),
    [blogCategories],
  )

  return (
    <>
      <div className="cupost-page">
        <Spin spinning={state.loading || isSubmitting} tip="Loading...">
          <Form
            layout="vertical"
            name="CUPostForm"
            form={form}
            onFinish={handleSubmit}
            className="form-wrap"
          >
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Item name="files" label="Image:">
                  <UploadFiles
                    isShowDirectory={false}
                    isMultiple={false}
                    files={state.post?.files || EMPTY_FILES}
                    imgsNumber={1}
                    onChangeFile={handleFilesChange}
                  />
                </Item>
              </Col>
              <Col xs={24} md={12}>
                <Item name="is_home" label="Show on home" valuePropName="checked">
                  <Switch />
                </Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Item name="title" label="Post title:" rules={TITLE_RULES}>
                  <Input placeholder="Post title" />
                </Item>
              </Col>
              <Col xs={24} md={12}>
                <Flex gap={8} align="center" style={CATEGORY_FLEX_STYLE}>
                  <Item name="blogCategoryId" label="Blog Category" style={CATEGORY_ITEM_STYLE}>
                    <Select allowClear placeholder="Select category" options={categoryOptions} />
                  </Item>
                  <Button type="primary" icon={PLUS_ICON} onClick={handleOpenCategoryModal} />
                </Flex>
              </Col>
            </Row>
            <Item name="content" label="Pattern text">
              <CustomEditor
                key="editor-form-blog"
                initialData={state.editorContent}
                onBlur={handleEditorBlur}
                page="blogs"
              />
            </Item>
            <Flex justify="center" gap={10} wrap="wrap">
              <Button className="btn-form" type="primary" htmlType="submit">
                Submit
              </Button>
              <Button className="btn-form" onClick={handleCancel}>
                Cancel
              </Button>
            </Flex>
          </Form>
        </Spin>
      </div>

      {categoryModalOpen ? (
        <BlogCategoryModal
          open={categoryModalOpen}
          blogCategories={blogCategories}
          onClose={handleCloseCategoryModal}
          onReload={loadCategories}
          onCategoryDeleted={handleCategoryDeleted}
        />
      ) : null}
    </>
  )
}

export default BlogForm

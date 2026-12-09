'use client'

import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { Button, Col, Flex, Form, Input, Row, Select, Spin, Switch } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

import UploadFiles from '@/app/components/ui/file-upload'
import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchBlogCategories } from '@/app/lib/services/blogCategoryService'
import { createUpdatePost, fetchPostDetail } from '@/app/lib/services/blogsService'
import { uploadMultipleImagesToServer } from '@/app/lib/utils'

import { useEntityFormSubmit } from '../_hooks/useEntityFormSubmit'
import BlogCategoryModal from './BlogCategoryModal'

import type { BlogCategory } from '@/app/lib/services/blogCategoryService'
import type { FileUpload, Post } from '@/app/lib/types'

const CustomEditor = dynamic(() => import('@/app/components/ui/rich-text-editor'), { ssr: false })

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
  const { Item } = Form
  const entityId = params?.id

  const [state, setState] = useState<BlogFormState>({
    loading: Boolean(entityId),
    post: {} as Post,
    editorContent: '',
  })
  const [blogCategories, setBlogCategories] = useState<BlogCategory[]>([])
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)

  const loadCategories = useCallback(async () => {
    const categories = await fetchBlogCategories()
    setBlogCategories(categories)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchBlogCategories().then((categories) => {
      if (!cancelled) setBlogCategories(categories)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!entityId) return
    let cancelled = false
    fetchPostDetail(entityId)
      .then((data) => {
        if (cancelled) return
        const newPost: BlogFormValues = {
          ...data,
          blogCategoryId: data.blogCategory?.id,
        }
        form.setFieldsValue(newPost)
        setState((prev) => ({
          ...prev,
          post: newPost,
          editorContent: newPost.content || '',
        }))
      })
      .finally(() => {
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

  const handleCategoryDeleted = (id: string) => {
    if (form.getFieldValue('blogCategoryId') === id) {
      form.setFieldsValue({ blogCategoryId: undefined })
    }
  }

  const categoryOptions = blogCategories.map((cat) => ({
    label: cat.name,
    value: cat.id,
  }))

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
                    files={state.post?.files || []}
                    imgsNumber={1}
                    onChangeFile={(files: FileUpload[]) => {
                      form.setFieldsValue({ files })
                    }}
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
                <Item
                  name="title"
                  label="Post title:"
                  rules={[{ required: true, message: 'Please enter post title' }]}
                >
                  <Input placeholder="Post title" />
                </Item>
              </Col>
              <Col xs={24} md={12}>
                <Flex gap={8} align="center" style={{ width: '100%' }}>
                  <Item
                    name="blogCategoryId"
                    label="Blog Category"
                    style={{ flex: 1, marginBottom: 0 }}
                  >
                    <Select allowClear placeholder="Select category" options={categoryOptions} />
                  </Item>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setCategoryModalOpen(true)}
                  />
                </Flex>
              </Col>
            </Row>
            <Item name="content" label="Pattern text">
              <CustomEditor
                key="editor-form-blog"
                initialData={state.editorContent}
                onBlur={(_, editor) => {
                  const content = editor.getData()
                  form.setFieldsValue({ content })
                  setState((prev) => ({ ...prev, editorContent: content }))
                }}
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

      <BlogCategoryModal
        open={categoryModalOpen}
        blogCategories={blogCategories}
        onClose={() => setCategoryModalOpen(false)}
        onReload={loadCategories}
        onCategoryDeleted={handleCategoryDeleted}
      />
    </>
  )
}

export default BlogForm

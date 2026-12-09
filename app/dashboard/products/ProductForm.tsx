'use client'

import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import {
  Button,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Space,
  Spin,
  Switch,
  TreeSelect,
} from 'antd'
import Select from 'antd/es/select'

import UploadFiles from '@/app/components/ui/file-upload'
import { CURRENCY_LIST, ROUTE_PATH } from '@/app/lib/constants'
import { fetchCategories } from '@/app/lib/services/categoryService'
import { createUpdateProduct, fetchProductDetail } from '@/app/lib/services/productService'
import { uploadMultipleImagesToServer } from '@/app/lib/utils'

import { useEntityFormSubmit } from '../_hooks/useEntityFormSubmit'

import type { DataNode } from 'rc-tree-select/lib/interface'
import type { Category, FileUpload, Product } from '@/app/lib/types'

const CustomEditor = dynamic(() => import('@/app/components/ui/rich-text-editor'), {
  ssr: false,
})

interface ProductFormProps {
  params?: {
    id: string
  }
}

type ProductFormValues = Omit<Product, 'category'>

interface ProductFormState {
  loading: boolean
  product: Product
  editorContent: string
}

const ProductForm = ({ params }: ProductFormProps) => {
  const [form] = Form.useForm<ProductFormValues>()
  const { TextArea } = Input
  const { Item } = Form
  const entityId = params?.id

  const [categories, setCategories] = useState<Category[]>([])
  const [state, setState] = useState<ProductFormState>({
    loading: Boolean(entityId),
    product: {} as Product,
    editorContent: '',
  })

  useEffect(() => {
    let cancelled = false
    fetchCategories().then((data) => {
      if (!cancelled) setCategories(data as Category[])
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!entityId) return
    let cancelled = false
    fetchProductDetail(entityId)
      .then((product) => {
        if (cancelled) return
        const { category, ...restProduct } = product
        const newProduct: ProductFormValues = {
          ...restProduct,
          category_id: category?.id !== undefined ? String(category.id) : undefined,
        }
        form.setFieldsValue(newProduct)
        setState((prev) => ({
          ...prev,
          product: newProduct,
          editorContent: product.content || '',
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
    async (values: ProductFormValues, id?: string): Promise<Product> => {
      const categoryName = categories.find((ct) => ct.key === values.category_id)?.name
      const images = await uploadMultipleImagesToServer(
        values.images ?? [],
        'products',
        categoryName,
      )
      return {
        ...values,
        ...(id ? { id } : {}),
        images,
      }
    },
    [categories],
  )

  const handleSuccessReset = useCallback(() => {
    setState({
      loading: false,
      product: {} as Product,
      editorContent: '',
    })
  }, [])

  const { isSubmitting, handleSubmit, handleCancel } = useEntityFormSubmit<
    ProductFormValues,
    Product
  >({
    form,
    entityId,
    entityLabel: 'product',
    redirectPath: ROUTE_PATH.DASHBOARD_PRODUCTS,
    preparePayload,
    submitEntity: createUpdateProduct,
    onSuccessReset: handleSuccessReset,
  })

  const isBusy = state.loading || isSubmitting

  return (
    <div className="cruproduct-page">
      <Spin spinning={isBusy} tip="Loading...">
        <Form
          layout="vertical"
          name="CUProductForm"
          form={form}
          onFinish={handleSubmit}
          className="form-wrap"
          initialValues={{ currency_code: CURRENCY_LIST[0].value }}
        >
          <Item name="images" label="Images:">
            <UploadFiles
              defaultImageMode="normal"
              files={state.product.images || []}
              onChangeFile={(files: FileUpload[]) => {
                form.setFieldsValue({ images: files })
              }}
            />
          </Item>
          <Row gutter={48}>
            <Col span={24}>
              <Item
                name="name"
                label="Product name:"
                rules={[{ required: true, message: 'Please enter product name' }]}
              >
                <Input placeholder="Product name" />
              </Item>
            </Col>
            <Col xs={24} md={12}>
              <Item
                name="category_id"
                label="Category:"
                rules={[{ required: true, message: 'Please select the category' }]}
              >
                <TreeSelect treeData={categories as DataNode[]} />
              </Item>
            </Col>
            <Col xs={24} md={12}>
              <Space.Compact block>
                <Item name="price" label="Price:" style={{ width: '70%' }}>
                  <InputNumber
                    width="100%"
                    min={1}
                    max={100000000}
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  />
                </Item>
                <Item name="currency_code" label="Currency:" style={{ width: '30%' }}>
                  <Select options={CURRENCY_LIST} />
                </Item>
              </Space.Compact>
            </Col>
          </Row>
          <Row gutter={48}>
            <Col xs={24} md={12}>
              <Item name="link" label="Link:">
                <Input placeholder="Link mua hang" />
              </Item>
            </Col>

            <Col xs={24} md={12}>
              <Item name="is_home" label="Show on home page:">
                <Switch />
              </Item>
            </Col>
          </Row>
          <Item name="description" label="Description:">
            <TextArea rows={4} placeholder="Description" />
          </Item>
          <Item name="content" label="Pattern text">
            <CustomEditor
              key="editor-form-product"
              initialData={state.editorContent}
              onBlur={(_, editor) => {
                const content = editor.getData()
                form.setFieldsValue({ content })
                setState((prev) => ({ ...prev, editorContent: content }))
              }}
              page="products"
            />
          </Item>
          <Flex justify="center" gap={10} wrap="wrap">
            <Button
              className="btn-form"
              type="primary"
              htmlType="submit"
              loading={isBusy}
              disabled={isBusy}
            >
              Submit
            </Button>
            <Button className="btn-form" onClick={handleCancel}>
              Cancel
            </Button>
          </Flex>
        </Form>
      </Spin>
    </div>
  )
}

export default ProductForm

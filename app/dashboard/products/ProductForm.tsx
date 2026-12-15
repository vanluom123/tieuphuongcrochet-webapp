'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import {
  Button,
  Col,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Spin,
  Switch,
  TreeSelect,
} from 'antd'

import UploadFiles from '@/app/components/ui/file-upload'
import { CURRENCY_LIST, ROUTE_PATH } from '@/app/lib/constants'
import { fetchCategories } from '@/app/lib/services/categoryService'
import { createUpdateProduct, fetchProductDetail } from '@/app/lib/services/productService'
import { uploadMultipleImagesToServer } from '@/app/lib/utils'

import { useEntityFormSubmit } from '../_hooks/useEntityFormSubmit'

import type { CSSProperties } from 'react'
import type { DataNode } from 'rc-tree-select/lib/interface'
import type { Category, FileUpload, Product } from '@/app/lib/types'

const CustomEditor = dynamic(() => import('@/app/components/ui/rich-text-editor'), {
  ssr: false,
})

const { TextArea } = Input
const { Item } = Form

const EMPTY_FILES: FileUpload[] = []
const EMPTY_PRODUCT = {} as Product
const INITIAL_FORM_VALUES = { currency_code: CURRENCY_LIST[0].value }
const NAME_RULES = [{ required: true, message: 'Please enter product name' }]
const CATEGORY_RULES = [{ required: true, message: 'Please select the category' }]
const PRICE_ITEM_STYLE: CSSProperties = { width: '70%' }
const CURRENCY_ITEM_STYLE: CSSProperties = { width: '30%' }
const PRICE_THOUSANDS_REGEX = /\B(?=(\d{3})+(?!\d))/g

const formatPrice = (value: number | string | undefined): string =>
  `${value ?? ''}`.replace(PRICE_THOUSANDS_REGEX, ',')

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
  const entityId = params?.id

  const [categories, setCategories] = useState<Category[]>([])
  const [state, setState] = useState<ProductFormState>(() => ({
    loading: Boolean(entityId),
    product: EMPTY_PRODUCT,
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

    Promise.all([fetchCategories(), fetchProductDetail(entityId)])
      .then(([categoriesData, product]) => {
        if (cancelled) return
        const { category, ...restProduct } = product
        const newProduct: ProductFormValues = {
          ...restProduct,
          category_id: category?.id !== undefined ? String(category.id) : undefined,
        }
        form.setFieldsValue(newProduct)
        setCategories(categoriesData as Category[])
        setState({
          loading: false,
          product: newProduct,
          editorContent: product.content || '',
        })
      })
      .catch((error: unknown) => {
        console.error('Error loading product form data:', error)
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
    async (values: ProductFormValues, id?: string): Promise<Product> => {
      const categoryName = values.category_id
        ? categoryNameByKey.get(String(values.category_id))
        : undefined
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
    [categoryNameByKey],
  )

  const handleSuccessReset = useCallback(() => {
    setState({
      loading: false,
      product: EMPTY_PRODUCT,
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

  const handleImagesChange = useCallback(
    (files: FileUpload[]) => {
      form.setFieldsValue({ images: files })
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
          initialValues={INITIAL_FORM_VALUES}
        >
          <Item name="images" label="Images:">
            <UploadFiles
              defaultImageMode="normal"
              files={state.product.images || EMPTY_FILES}
              onChangeFile={handleImagesChange}
            />
          </Item>
          <Row gutter={48}>
            <Col span={24}>
              <Item name="name" label="Product name:" rules={NAME_RULES}>
                <Input placeholder="Product name" />
              </Item>
            </Col>
            <Col xs={24} md={12}>
              <Item name="category_id" label="Category:" rules={CATEGORY_RULES}>
                <TreeSelect treeData={categories as DataNode[]} />
              </Item>
            </Col>
            <Col xs={24} md={12}>
              <Space.Compact block>
                <Item name="price" label="Price:" style={PRICE_ITEM_STYLE}>
                  <InputNumber width="100%" min={1} max={100000000} formatter={formatPrice} />
                </Item>
                <Item name="currency_code" label="Currency:" style={CURRENCY_ITEM_STYLE}>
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
              onBlur={handleEditorBlur}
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

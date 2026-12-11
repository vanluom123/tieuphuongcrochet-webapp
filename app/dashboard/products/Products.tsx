'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

import DataTable from '@/app/components/ui/admin-table/AdminTable'
import SearchTable from '@/app/components/ui/admin-table/AdminTableToolbar'
import { ROUTE_PATH } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { fetchCategories } from '@/app/lib/services/categoryService'
import { deleteProduct, fetchProducts } from '@/app/lib/services/productService'
import { initialListParams } from '@/app/lib/types'

import type { TablePaginationConfig } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { DataNode } from 'rc-tree-select/lib/interface'
import type { Category, DataTableState, DataType, SearchParams } from '@/app/lib/types'

const SEARCH_FIELDS = ['name', 'description']

const Products = () => {
  const [state, setState] = useState<DataTableState>({
    loading: true,
    data: [],
    totalRecord: 0,
  })
  const [params, setParams] = useState(initialListParams)
  const [categories, setCategories] = useState<Category[]>([])

  const t = useTranslations('Product')
  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    fetchCategories()
      .then((categoriesData) => {
        if (!cancelled) {
          setCategories(categoriesData as Category[])
        }
      })
      .catch((error: unknown) => {
        console.error('Error fetching categories:', error)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchProducts(params)
      .then(({ data, totalRecords }) => {
        if (!cancelled) {
          setState({ loading: false, data, totalRecord: totalRecords })
        }
      })
      .catch((error: unknown) => {
        console.error('Error fetching products:', error)
        if (!cancelled) {
          setState((prev) => ({ ...prev, loading: false }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [params])

  const onEditRecord = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.DASHBOARD_PRODUCTS}/${id}`)
    },
    [router],
  )

  const onDeleteRecord = useCallback(
    async (rd: string | number) => {
      try {
        setState((prev) => ({ ...prev, loading: true }))
        const res = await deleteProduct(String(rd))
        if (res.success) {
          notification.success({ message: 'Success', description: 'Delete product successfully' })
        } else {
          notification.error({ message: 'Failed', description: res.message })
        }
        const { data, totalRecords } = await fetchProducts(params)
        setState({ loading: false, data, totalRecord: totalRecords })
      } catch (error: unknown) {
        console.error('Error deleting product:', error)
        setState((prev) => ({ ...prev, loading: false }))
      }
    },
    [params],
  )

  const columns: ColumnsType<DataType> = useMemo(
    () => [
      {
        title: t('Fields.name'),
        dataIndex: 'name',
      },
      {
        title: t('Fields.price'),
        dataIndex: 'price',
      },
      {
        title: t('Fields.currency_code'),
        dataIndex: 'currencyCode',
      },
    ],
    [t],
  )

  const onAddNew = useCallback(() => {
    router.push(`${ROUTE_PATH.DASHBOARD_PRODUCTS}/${ROUTE_PATH.CREATE}`)
  }, [router])

  const onPageChange = useCallback((pagination: TablePaginationConfig) => {
    const current = pagination.current ?? 1
    setState((prev) => ({ ...prev, loading: true }))
    setParams((prev) => ({
      ...prev,
      pageNo: current - 1,
      pageSize: pagination.pageSize ?? prev.pageSize,
    }))
  }, [])

  const onSearchChange = useCallback((searchParams: SearchParams) => {
    setState((prev) => ({ ...prev, loading: true }))
    setParams((prev) => ({
      ...prev,
      ...searchParams,
    }))
  }, [])

  return (
    <div className="products-admin">
      <SearchTable
        catalogKind="product"
        isShowFilter
        onAddNew={onAddNew}
        onSearchChange={onSearchChange}
        loading={state.loading}
        searchFields={SEARCH_FIELDS}
        categories={categories as DataNode[]}
      />
      <div className="admin-table">
        <DataTable
          loading={state.loading}
          pageSize={params.pageSize}
          pageIndex={params.pageNo}
          isShowImage
          visiblePagination
          dataSource={state.data}
          customColumns={columns}
          totalPageSize={state.totalRecord}
          onEditRecord={onEditRecord}
          onTableChange={onPageChange}
          onDeleteRecord={onDeleteRecord}
        />
      </div>
    </div>
  )
}

export default Products

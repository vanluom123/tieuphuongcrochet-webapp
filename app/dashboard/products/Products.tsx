'use client'

import { useEffect, useState } from 'react'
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
import type { DataNode } from 'rc-tree-select/lib/interface'
import type { Category, DataTableState, SearchParams } from '@/app/lib/types'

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
    Promise.all([fetchProducts(params), fetchCategories()])
      .then(([{ data, totalRecords }, categoriesData]) => {
        if (cancelled) return
        setState((prev) => ({ ...prev, data, totalRecord: totalRecords }))
        setCategories(categoriesData as Category[])
      })
      .finally(() => {
        if (!cancelled) {
          setState((prev) => ({ ...prev, loading: false }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [params])

  const onEditRecord = (id: string | number) => {
    router.push(`${ROUTE_PATH.DASHBOARD_PRODUCTS}/${id}`)
  }

  const onDeleteRecord = async (rd: string | number) => {
    try {
      setState((prev) => ({ ...prev, loading: true }))
      const res = await deleteProduct(String(rd))
      if (res.success) {
        notification.success({ message: 'Success', description: 'Delete product successfully' })
      } else {
        notification.error({ message: 'Failed', description: res.message })
      }
      const { data, totalRecords } = await fetchProducts(params)
      setState((prev) => ({ ...prev, data, totalRecord: totalRecords }))
    } catch (error: unknown) {
      console.error('Error deleting product:', error)
    } finally {
      setState((prev) => ({ ...prev, loading: false }))
    }
  }

  const columns = [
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
  ]

  const onAddNew = () => {
    router.push(`${ROUTE_PATH.DASHBOARD_PRODUCTS}/${ROUTE_PATH.CREATE}`)
  }

  const onPageChange = (pagination: TablePaginationConfig) => {
    const current = pagination.current ?? 1
    const pageSize = pagination.pageSize ?? params.pageSize
    setState((prev) => ({ ...prev, loading: true }))
    setParams({
      ...params,
      pageNo: current - 1,
      pageSize,
    })
  }

  const onSearchChange = (searchParams: SearchParams) => {
    setState((prev) => ({ ...prev, loading: true }))
    setParams({
      ...params,
      ...searchParams,
    })
  }

  return (
    <div className="products-admin">
      <SearchTable
        isShowFilter
        onAddNew={onAddNew}
        onSearchChange={onSearchChange}
        loading={state.loading}
        searchFields={['name', 'description']}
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

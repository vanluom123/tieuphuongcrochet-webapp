'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Tag } from 'antd'
import { useTranslations } from 'next-intl'

import DataTable from '@/app/components/ui/admin-table/AdminTable'
import SearchTable from '@/app/components/ui/admin-table/AdminTableToolbar'
import { ROUTE_PATH } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { fetchCategories } from '@/app/lib/services/categoryService'
import { deleteFreePattern, fetchFreePatterns } from '@/app/lib/services/freePatternService'
import { initialListParams } from '@/app/lib/types'
import { getStatusColor } from '@/app/lib/utils'

import type { TablePaginationConfig } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { SegmentedValue } from 'antd/es/segmented'
import type { DataNode } from 'rc-tree-select/lib/interface'
import type {
  Category,
  DataTableState,
  DataType,
  SearchParams,
  TTranslationStatus,
} from '@/app/lib/types'

const SEARCH_FIELDS = ['name', 'author', 'description']

const FreePatterns = () => {
  const [state, setState] = useState<DataTableState>({
    loading: true,
    data: [],
    totalRecord: 0,
  })
  const [params, setParams] = useState(initialListParams)
  const [categories, setCategories] = useState<Category[]>([])

  const t = useTranslations('FreePattern')
  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    fetchCategories()
      .then((data) => {
        if (!cancelled) {
          setCategories(data as Category[])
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
    fetchFreePatterns(params, { revalidate: 0 })
      .then(({ data, totalRecords }) => {
        if (!cancelled) {
          setState({ loading: false, data, totalRecord: totalRecords })
        }
      })
      .catch((error: unknown) => {
        console.error('Error fetching free patterns:', error)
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
      router.push(`${ROUTE_PATH.DASHBOARD_FREE_PATTERNS}/${id}`)
    },
    [router],
  )

  const onDeleteRecord = useCallback(
    async (rd: string | number) => {
      try {
        const res = await deleteFreePattern(String(rd))
        if (res.success) {
          notification.success({
            message: 'Success',
            description: 'Delete free pattern successfully',
          })
        } else {
          notification.error({
            message: 'Failed',
            description: res.message || 'An unexpected error occurred',
          })
        }
        setState((prev) => ({ ...prev, loading: true }))
        const { data, totalRecords } = await fetchFreePatterns(params, { revalidate: 0 })
        setState({ loading: false, data, totalRecord: totalRecords })
      } catch (error: unknown) {
        notification.error({
          message: 'Failed',
          description: error instanceof Error ? error.message : 'An unexpected error occurred',
        })
        console.error('Error deleting pattern:', error)
        setState((prev) => ({ ...prev, loading: false }))
      }
    },
    [params],
  )

  const columns: ColumnsType<DataType> = useMemo(
    () => [
      {
        title: t('Fields.category'),
        dataIndex: 'category',
        render: (category?: Category) => <span>{category?.name}</span>,
      },
      {
        title: t('Fields.author'),
        dataIndex: 'author',
        width: '25%',
      },
      {
        title: t('Fields.status'),
        dataIndex: 'status',
        render: (value: SegmentedValue) => (
          <Tag className="status-tag" color={getStatusColor(value as TTranslationStatus)}>
            {value ? t(`status.${value}`) : t('status.NONE')}
          </Tag>
        ),
      },
    ],
    [t],
  )

  const onAddNew = useCallback(() => {
    router.push(`${ROUTE_PATH.DASHBOARD_FREE_PATTERNS}/${ROUTE_PATH.CREATE}`)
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
    <div className="patterns-admin">
      <SearchTable
        isShowFilter
        onAddNew={onAddNew}
        onSearchChange={onSearchChange}
        loading={state.loading}
        searchFields={SEARCH_FIELDS}
        catalogKind="chart"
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

export default FreePatterns

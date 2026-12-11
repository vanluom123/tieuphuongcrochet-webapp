'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { sfLike } from 'spring-filter-query-builder'

import DataTable from '@/app/components/ui/admin-table/AdminTable'
import SearchTable from '@/app/components/ui/admin-table/AdminTableToolbar'
import { ROUTE_PATH } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { deletePost, fetchBlogs } from '@/app/lib/services/blogsService'
import { initialListParams } from '@/app/lib/types'

import type { TablePaginationConfig } from 'antd'
import type { SearchProps } from 'antd/es/input'
import type { ColumnsType } from 'antd/es/table'
import type { DataTableState, DataType } from '@/app/lib/types'

const BLOG_CUSTOM_COLUMNS: ColumnsType<DataType> = [
  {
    title: 'Show on home',
    dataIndex: 'is_home',
    render: (value: boolean) => (value ? 'Yes' : 'No'),
  },
  {
    title: 'Created Date',
    dataIndex: 'createdDate',
  },
]

const Blogs = () => {
  const [state, setState] = useState<DataTableState>({
    loading: true,
    data: [],
    totalRecord: 0,
  })
  const [params, setParams] = useState(initialListParams)
  const router = useRouter()
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchBlogs(params)
      .then(({ data, totalRecords }) => {
        if (!cancelled) {
          setState({ loading: false, data, totalRecord: totalRecords })
        }
      })
      .catch((error: unknown) => {
        console.error('Error fetching blogs:', error)
        if (!cancelled) {
          setState((prev) => ({ ...prev, loading: false }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [params])

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current)
      }
    }
  }, [])

  const onEditRecord = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.DASHBOARD_POSTS}/${id}`)
    },
    [router],
  )

  const onDeleteRecord = useCallback(async (id: string | number) => {
    const res = await deletePost(String(id))
    if (res.success) {
      notification.success({ message: 'Success', description: 'Delete post successfully' })
    } else {
      notification.error({ message: 'Failed', description: res.message })
    }
  }, [])

  const debouncedSearch = useCallback((value: string) => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current)
    }
    searchTimerRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, loading: true }))
      setParams((prev) => ({
        ...prev,
        filter: sfLike('title', value).toString(),
      }))
    }, 500)
  }, [])

  const onSearch: SearchProps['onSearch'] = useCallback(
    (value: string) => {
      debouncedSearch(value)
    },
    [debouncedSearch],
  )

  const onPageChange = useCallback((pagination: TablePaginationConfig) => {
    const current = pagination.current ?? 1
    setState((prev) => ({ ...prev, loading: true }))
    setParams((prev) => ({
      ...prev,
      pageNo: current - 1,
      pageSize: pagination.pageSize ?? prev.pageSize,
    }))
  }, [])

  const onAddNew = useCallback(() => {
    router.push(`${ROUTE_PATH.DASHBOARD_POSTS}/${ROUTE_PATH.CREATE}`)
  }, [router])

  return (
    <div className="blogs-admin">
      <SearchTable onAddNew={onAddNew} onSearch={onSearch} />
      <div className="admin-table">
        <DataTable
          loading={state.loading}
          pageSize={params.pageSize}
          pageIndex={params.pageNo}
          isShowImage
          visiblePagination
          dataSource={state.data}
          totalPageSize={state.totalRecord}
          onEditRecord={onEditRecord}
          onTableChange={onPageChange}
          onDeleteRecord={onDeleteRecord}
          customColumns={BLOG_CUSTOM_COLUMNS}
        />
      </div>
    </div>
  )
}

export default Blogs

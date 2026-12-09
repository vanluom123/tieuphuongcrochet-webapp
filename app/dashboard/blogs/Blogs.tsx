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
import type { DataTableState } from '@/app/lib/types'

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
          setState((prev) => ({ ...prev, data, totalRecord: totalRecords }))
        }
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

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current)
      }
    }
  }, [])

  const onEditRecord = (id: string | number) => {
    router.push(`${ROUTE_PATH.DASHBOARD_POSTS}/${id}`)
  }

  const onDeleteRecord = async (id: string | number) => {
    const res = await deletePost(String(id))
    if (res.success) {
      notification.success({ message: 'Success', description: 'Delete post successfully' })
    } else {
      notification.error({ message: 'Failed', description: res.message })
    }
  }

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

  const onSearch: SearchProps['onSearch'] = (value) => {
    debouncedSearch(value)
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

  const customColumns = [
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

  const onAddNew = () => {
    router.push(`${ROUTE_PATH.DASHBOARD_POSTS}/${ROUTE_PATH.CREATE}`)
  }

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
          customColumns={customColumns}
        />
      </div>
    </div>
  )
}

export default Blogs

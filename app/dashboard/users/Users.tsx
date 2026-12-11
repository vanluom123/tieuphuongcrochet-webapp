'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { sfLike, sfOr } from 'spring-filter-query-builder'

import DataTable from '@/app/components/ui/admin-table/AdminTable'
import SearchTable from '@/app/components/ui/admin-table/AdminTableToolbar'
import { ROUTE_PATH } from '@/app/lib/constants'
import { deleteUser, fetchUsers } from '@/app/lib/services/userService'
import { initialListParams } from '@/app/lib/types'

import type { TablePaginationConfig } from 'antd'
import type { SearchProps } from 'antd/es/input'
import type { ColumnsType } from 'antd/es/table'
import type { DataTableState, DataType } from '@/app/lib/types'

const NOOP = () => {}

const USER_COLUMNS: ColumnsType<DataType> = [
  {
    title: 'Id',
    dataIndex: 'id',
    render: (value: string) => <Link href={`${ROUTE_PATH.PROFILE}/${value}`}>{value}</Link>,
  },
  {
    title: 'Email',
    dataIndex: 'email',
  },
  {
    title: 'Role',
    dataIndex: 'role',
  },
  {
    title: 'Created date',
    dataIndex: 'createdDate',
  },
  {
    title: 'Last modified date',
    dataIndex: 'lastModifiedDate',
  },
]

const Users = () => {
  const [params, setParams] = useState(initialListParams)
  const router = useRouter()
  const [state, setState] = useState<DataTableState>({
    loading: true,
    data: [],
    totalRecord: 0,
  })
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchUsers(params)
      .then(({ data, totalRecords }) => {
        if (!cancelled) {
          setState({
            loading: false,
            data: data as DataType[],
            totalRecord: totalRecords,
          })
        }
      })
      .catch((error: unknown) => {
        console.error('Error fetching users:', error)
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
      router.push(`${ROUTE_PATH.DASHBOARD_USERS}/${id}`)
    },
    [router],
  )

  const onDeleteRecord = useCallback((id: string | number) => {
    void deleteUser(String(id))
  }, [])

  const debouncedSearch = useCallback((value: string) => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current)
    }
    searchTimerRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, loading: true }))
      setParams((prev) => ({
        ...prev,
        filter: sfOr([sfLike('name', value), sfLike('email', value)]).toString(),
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

  return (
    <div className="users-admin">
      <SearchTable
        isShowAddNew={false}
        onSearch={onSearch}
        loading={state.loading}
        onAddNew={NOOP}
      />
      <div className="admin-table">
        <DataTable
          loading={state.loading}
          dataSource={state.data}
          onDeleteRecord={onDeleteRecord}
          onEditRecord={onEditRecord}
          customColumns={USER_COLUMNS}
          totalPageSize={state.totalRecord}
          pageSize={params.pageSize}
          pageIndex={params.pageNo}
          visiblePagination
          onTableChange={onPageChange}
        />
      </div>
    </div>
  )
}

export default Users

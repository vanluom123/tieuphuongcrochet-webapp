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
import type { DataTableState, DataType } from '@/app/lib/types'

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
          setState((prev) => ({
            ...prev,
            data: data as DataType[],
            totalRecord: totalRecords,
          }))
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
    router.push(`${ROUTE_PATH.DASHBOARD_USERS}/${id}`)
  }

  const onDeleteRecord = (id: string | number) => {
    deleteUser(String(id))
  }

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

  const columns = [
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

  return (
    <div className="users-admin">
      <SearchTable
        isShowAddNew={false}
        onSearch={onSearch}
        loading={state.loading}
        onAddNew={() => {}}
      />
      <div className="admin-table">
        <DataTable
          loading={state.loading}
          dataSource={state.data}
          onDeleteRecord={onDeleteRecord}
          onEditRecord={onEditRecord}
          customColumns={columns}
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

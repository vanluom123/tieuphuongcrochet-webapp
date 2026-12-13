'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { useSession } from 'next-auth/react'

import DataTable from '@/app/components/ui/admin-table/AdminTable'
import SearchTable from '@/app/components/ui/admin-table/AdminTableToolbar'
import { notification } from '@/app/lib/notify'
import { deleteCategory, fetchCategories } from '@/app/lib/services/categoryService'

import type { Key } from 'react'
import type { CheckboxOptionType } from 'antd'
import type { DataTableState, DataType } from '@/app/lib/types'

const CategoryModal = dynamic(() => import('./CategoryModal'), { ssr: false })

const EMPTY_CATEGORY = {} as DataType

const CategoriesList = () => {
  const [state, setState] = useState<DataTableState>({
    loading: true,
    data: [],
    totalRecord: 0,
  })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [categorySelected, setCategorySelected] = useState<DataType>(EMPTY_CATEGORY)
  const { status } = useSession()

  const loadCategories = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }))
    try {
      const data = await fetchCategories()
      setState((prev) => ({ ...prev, data: data as DataType[], loading: false }))
    } catch (error: unknown) {
      console.error('Error fetching categories:', error)
      setState((prev) => ({ ...prev, loading: false }))
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchCategories()
      .then((data) => {
        if (!cancelled) {
          setState((prev) => ({ ...prev, data: data as DataType[], loading: false }))
        }
      })
      .catch((error: unknown) => {
        console.error('Error fetching categories:', error)
        if (!cancelled) {
          setState((prev) => ({ ...prev, loading: false }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const showModal = useCallback(() => {
    setIsModalOpen(true)
  }, [])

  const onEditRecord = useCallback((_key: Key, record?: DataType) => {
    if (record) {
      setCategorySelected(record)
      setIsModalOpen(true)
    }
  }, [])

  const onDeleteRecord = useCallback(
    async (key: Key) => {
      const res = await deleteCategory(String(key))
      if (res.success) {
        notification.success({ message: 'Success', description: 'Delete category successfully' })
      } else {
        notification.error({ message: 'Failed', description: res.message })
      }
      await loadCategories()
    },
    [loadCategories],
  )

  const categoryOptions: CheckboxOptionType<string>[] = useMemo(
    () =>
      state.data.map((item) => ({
        value: String(item.key),
        label: item.name,
      })),
    [state.data],
  )

  return (
    <>
      <div className="category-page">
        <SearchTable onAddNew={showModal} />
        <div className="admin-table">
          <DataTable<DataType>
            loading={state.loading || status === 'loading'}
            dataSource={state.data}
            onDeleteRecord={onDeleteRecord}
            onEditRecord={onEditRecord}
          />
        </div>
      </div>
      {isModalOpen ? (
        <CategoryModal
          categorySelected={categorySelected}
          setCategorySelected={setCategorySelected}
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          categories={categoryOptions}
          reloadCategories={loadCategories}
        />
      ) : null}
    </>
  )
}

export default CategoriesList

'use client'

import { startTransition, useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

import { sfLike, sfOr } from 'spring-filter-query-builder'

import HeaderPart from '@/app/components/layout/section-heading'
import ViewTable from '@/app/components/ui/catalog-grid/CatalogGrid'
import { ALL_ITEM, ROUTE_PATH } from '@/app/lib/constants'
import { fetchProducts } from '@/app/lib/services/productService'
import { initialListParams } from '@/app/lib/types'

import type { Category, DataTableState, DataType } from '@/app/lib/types'

interface ProductsProps {
  initialData: DataTableState
  categories: Category[]
}

const Products = ({ initialData, categories }: ProductsProps) => {
  const [state, setState] = useState(initialData)
  const [params, setParams] = useState(initialListParams)
  const isInitialMount = useRef(true)

  const router = useRouter()

  const handlePageChange = useCallback((current: number, pageSize: number) => {
    startTransition(() => {
      setParams((prev) => ({
        ...prev,
        pageNo: current - 1,
        pageSize,
      }))
    })
  }, [])

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }
    let cancelled = false
    const load = async () => {
      setState((prevState) => ({ ...prevState, loading: true }))
      try {
        const { data, totalRecords } = await fetchProducts(params)
        if (!cancelled) {
          setState((prevState) => ({ ...prevState, data, totalRecord: totalRecords }))
        }
      } finally {
        if (!cancelled) {
          setState((prevState) => ({ ...prevState, loading: false }))
        }
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [params])

  const handleSearchProducts = useCallback((value: string) => {
    const newFilter = sfOr([sfLike('name', value), sfLike('description', value)]).toString()
    startTransition(() => {
      setParams((prevParams) => ({
        ...prevParams,
        filter: newFilter,
      }))
    })
  }, [])

  const handleViewProduct = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.SHOP}/${id}`)
    },
    [router],
  )

  const handleTabChange = useCallback((key: string | number) => {
    startTransition(() => {
      setParams((prevParams) => ({
        ...prevParams,
        categoryId: key === ALL_ITEM.key ? '' : (key as string),
      }))
    })
  }, [])

  return (
    <div className="shop-page scroll-animate">
      <HeaderPart titleId="Shop.title" descriptionId="Shop.description" />
      <ViewTable
        mode="Product"
        onReadDetail={handleViewProduct}
        dataSource={state.data}
        total={state.totalRecord}
        loading={state.loading}
        isShowTabs
        itemsTabs={categories as DataType[]}
        pageIndex={params.pageNo}
        pageSize={params.pageSize}
        onPageChange={handlePageChange}
        onSearch={handleSearchProducts}
        onTabChange={handleTabChange}
      />
    </div>
  )
}

export default Products

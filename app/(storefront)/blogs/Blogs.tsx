'use client'

import { startTransition, useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Alert, Flex } from 'antd'
import { useTranslations } from 'next-intl'
import { sfLike } from 'spring-filter-query-builder'

import ViewTable from '@/app/components/ui/catalog-grid/CatalogGrid'
import { ALL_ITEM, ROUTE_PATH } from '@/app/lib/constants'
import { fetchBlogs } from '@/app/lib/services/blogsService'
import { initialListParams } from '@/app/lib/types'

import type { DataTableState, DataType } from '@/app/lib/types'

interface BlogsProps {
  initialData: DataTableState
  blogCategories: DataType[]
}

const Blogs = ({ initialData, blogCategories }: BlogsProps) => {
  const [state, setState] = useState(initialData)
  const [params, setParams] = useState(initialListParams)
  const isInitialMount = useRef(true)

  const t = useTranslations('Blog')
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
        const { data, totalRecords } = await fetchBlogs(params)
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

  const handleSearchPosts = useCallback((value: string) => {
    const newFilter = sfLike('title', value).toString()
    startTransition(() => {
      setParams((prev) => ({
        ...prev,
        filter: newFilter,
      }))
    })
  }, [])

  const handleTabChange = useCallback((key: string | number) => {
    startTransition(() => {
      setParams((prev) => ({
        ...prev,
        categoryId: key === ALL_ITEM.key ? '' : (key as string),
      }))
    })
  }, [])

  const handleViewBlog = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.BLOG}/${id}`)
    },
    [router],
  )

  return (
    <Flex vertical className="blog-page scroll-animate" gap={30}>
      <Alert type="success" className="animation-alert" message={t('message')} showIcon />
      <ViewTable
        mode="Blog"
        onReadDetail={handleViewBlog}
        pageIndex={params.pageNo}
        pageSize={params.pageSize}
        dataSource={state.data}
        onPageChange={handlePageChange}
        onSearch={handleSearchPosts}
        total={state.totalRecord}
        loading={state.loading}
        isShowTabs
        itemsTabs={blogCategories}
        onTabChange={handleTabChange}
      />
    </Flex>
  )
}

export default Blogs

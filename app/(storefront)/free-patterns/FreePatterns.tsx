'use client'

import { startTransition, useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'

import { PlusOutlined } from '@ant-design/icons'
import { FloatButton } from 'antd'
import { useSession } from 'next-auth/react'

import HeaderPart from '@/app/components/layout/section-heading'
import ViewTable from '@/app/components/ui/catalog-grid/CatalogGrid'
import { getValidAccessToken } from '@/app/lib/api/authHttpClient'
import { ALL_ITEM, ROUTE_PATH, TRANSLATION_STATUS } from '@/app/lib/constants'
import { fetchFreePatterns } from '@/app/lib/services/freePatternService'
import { initialListParams } from '@/app/lib/types'
import { combineFilters } from '@/app/lib/utils/filter'

import type { Category, DataTableState, DataType } from '@/app/lib/types'
import type { SegmentedValue } from 'antd/es/segmented'

const FreePatternFormModal = dynamic(
  () => import('@/app/components/features/profile/FreePatternFormModal'),
  { ssr: false },
)

interface FreePatternProps {
  categories: Category[]
  initialData: DataTableState
}

const SEARCH_FIELDS = ['name', 'description', 'author']
const PLUS_ICON = <PlusOutlined />
const FETCH_NO_CACHE: NextFetchRequestConfig = { revalidate: 0 }

const FreePatterns = ({ categories, initialData }: FreePatternProps) => {
  const router = useRouter()
  const [state, setState] = useState<DataTableState>(initialData)
  const [params, setParams] = useState(initialListParams)
  const [modalData, setModalData] = useState({
    open: false,
    id: '',
  })
  const filtersRef = useRef({
    status: '',
    search: '',
  })

  const { data: session, status: sessionStatus } = useSession()
  const currentUserId = session?.user?.id
  const hasHydratedRef = useRef(false)
  const lastUserIdRef = useRef<string | undefined>(undefined)
  const lastParamsRef = useRef(params)

  const handlePageChange = useCallback((current: number, pageSize: number) => {
    startTransition(() => {
      setParams((prev) => ({
        ...prev,
        pageNo: current - 1,
        pageSize,
      }))
    })
  }, [])

  const handleSearchFreePatterns = useCallback((value: string) => {
    const nextFilters = { ...filtersRef.current, search: value }
    filtersRef.current = nextFilters
    startTransition(() => {
      setParams((prevParams) => ({
        ...prevParams,
        filter: combineFilters({
          ...nextFilters,
          searchFields: SEARCH_FIELDS,
        }),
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

  const handleStatusFilter = useCallback((value: SegmentedValue) => {
    const status = value === TRANSLATION_STATUS.ALL ? '' : (value as string)
    const nextFilters = { ...filtersRef.current, status }
    filtersRef.current = nextFilters
    startTransition(() => {
      setParams((prevParams) => ({
        ...prevParams,
        filter: combineFilters({
          ...nextFilters,
          searchFields: SEARCH_FIELDS,
        }),
      }))
    })
  }, [])

  const handleReadDetail = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.FREEPATTERNS}/${id}`)
    },
    [router],
  )

  const handleRefreshData = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }))
    try {
      const response = await fetchFreePatterns(lastParamsRef.current, FETCH_NO_CACHE)
      setState({
        loading: false,
        data: response.data || [],
        totalRecord: response.totalRecords || 0,
      })
    } catch (error: unknown) {
      console.error('Error fetching free patterns:', error)
      setState({ loading: false, data: [], totalRecord: 0 })
    }
  }, [])

  useEffect(() => {
    if (sessionStatus === 'loading') {
      return
    }

    if (!hasHydratedRef.current) {
      hasHydratedRef.current = true
      lastUserIdRef.current = currentUserId
      lastParamsRef.current = params
      return
    }

    if (lastUserIdRef.current === currentUserId && lastParamsRef.current === params) {
      return
    }
    lastUserIdRef.current = currentUserId
    lastParamsRef.current = params

    let cancelled = false
    const loadData = async () => {
      setState((prev) => ({ ...prev, loading: true }))
      try {
        const response = await fetchFreePatterns(params, FETCH_NO_CACHE)
        if (!cancelled) {
          setState({
            loading: false,
            data: response.data || [],
            totalRecord: response.totalRecords || 0,
          })
        }
      } catch (error: unknown) {
        console.error('Error fetching free patterns:', error)
        if (!cancelled) {
          setState({ loading: false, data: [], totalRecord: 0 })
        }
      }
    }

    void loadData()
    return () => {
      cancelled = true
    }
  }, [params, currentUserId, sessionStatus])

  const handleAddPattern = useCallback(() => {
    void getValidAccessToken().then(() => {
      setModalData({ open: true, id: '' })
    })
  }, [])

  return (
    <div className="shop-page scroll-animate">
      <HeaderPart titleId="FreePattern.title" descriptionId="FreePattern.description" />
      <ViewTable
        mode="Pattern"
        onReadDetail={handleReadDetail}
        dataSource={state.data}
        total={state.totalRecord}
        loading={state.loading}
        isShowTabs
        itemsTabs={categories as DataType[]}
        pageIndex={params.pageNo}
        pageSize={params.pageSize}
        onPageChange={handlePageChange}
        onSearch={handleSearchFreePatterns}
        onTabChange={handleTabChange}
        onStatusFilter={handleStatusFilter}
        isShowStatusFilter
      />
      <FloatButton
        type="primary"
        className="float-btn-right-bottom"
        icon={PLUS_ICON}
        onClick={handleAddPattern}
      />
      {modalData.open ? (
        <FreePatternFormModal
          modalData={modalData}
          setModalData={setModalData}
          onRefreshData={handleRefreshData}
          draftOwnerId={currentUserId}
        />
      ) : null}
    </div>
  )
}

export default FreePatterns

'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { Affix, Col, Empty, Flex, Input, Pagination, Row, Spin } from 'antd'
import { useTranslations } from 'next-intl'

import BlogCard from '@/app/components/features/blogs/BlogCard'
import ListViewItem from '@/app/components/features/catalog/CatalogListItem'
import FreePatternCard from '@/app/components/features/patterns/PatternCard'
import FreePatternStatus from '@/app/components/features/patterns/TranslationStatusTag'
import ProductCard from '@/app/components/features/products/ProductCard'
import { ALL_ITEM, TRANSLATION_OPTIONS, TRANSLATION_STATUS } from '@/app/lib/constants'
import { mapTabsData } from '@/app/lib/utils'

import CategoryMenu from './CategoryFilterMenu'
import DirectionGroup from './DirectionGroup'

import type { RowProps } from 'antd'
import type { SegmentedValue } from 'antd/es/segmented'
import type { DataType, Pattern, Post, Product, TDirection } from '@/app/lib/types'

import styles from './CatalogGrid.module.scss'

const { Search } = Input

const DEBOUNCE_MS = 500
const EMPTY_TABS: DataType[] = []
const SEARCH_INPUT_STYLE = { width: 304 } as const
const GRID_GUTTER: RowProps['gutter'] = [
  { xs: 8, sm: 16, xl: 24 },
  { xs: 12, sm: 16, xl: 24 },
]
const EMPTY_NODE = <Empty styles={{ image: { height: 80 } }} image={Empty.PRESENTED_IMAGE_SIMPLE} />

const showTotalItems = (totalItems: number, range: [number, number]): string =>
  `${range[0]}-${range[1]} of ${totalItems} items`

export interface ViewTableProps {
  dataSource: DataType[]
  mode: 'Pattern' | 'Product' | 'Blog'
  total?: number
  pageSize?: number
  onPageChange: (page: number, pageSize: number) => void
  onSearch?: (value: string) => void
  pageIndex?: number
  loading?: boolean
  onReadDetail: (key: string | number) => void
  isShowTabs?: boolean
  itemsTabs?: DataType[]
  onTabChange?: (key: string | number) => void
  onStatusFilter?: (value: SegmentedValue) => void
  isShowStatusFilter?: boolean
}

const ViewTable = ({
  dataSource,
  total = 0,
  pageSize = 12,
  onPageChange,
  onSearch,
  pageIndex = 0,
  itemsTabs = EMPTY_TABS,
  isShowTabs,
  mode,
  loading,
  isShowStatusFilter,
  onTabChange,
  onReadDetail,
  onStatusFilter,
}: ViewTableProps) => {
  const [direction, setDirection] = useState<TDirection>('horizontal')
  const containerRef = useRef<HTMLDivElement>(null)
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const t = useTranslations('App')
  const tViewTable = useTranslations('ViewTable')

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
    }
  }, [])

  const scrollToTop = useCallback((): void => {
    window.scrollTo(0, containerRef.current?.offsetTop ?? 0)
  }, [])

  const handleSearchBtn = useCallback(
    (value: string) => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current)
      }
      searchTimerRef.current = setTimeout(() => {
        if (onSearch) {
          onSearch(value)
          scrollToTop()
        }
      }, DEBOUNCE_MS)
    },
    [onSearch, scrollToTop],
  )

  const handleChangeStatus = useCallback(
    (value: SegmentedValue) => {
      if (statusTimerRef.current) {
        clearTimeout(statusTimerRef.current)
      }
      statusTimerRef.current = setTimeout(() => {
        onStatusFilter?.(value)
      }, DEBOUNCE_MS)
    },
    [onStatusFilter],
  )

  const handlePageChange = useCallback(
    (page: number, nextPageSize: number): void => {
      onPageChange(page, nextPageSize)
      scrollToTop()
    },
    [onPageChange, scrollToTop],
  )

  const handleClickMenu = useCallback(
    (key: string | number): void => {
      onTabChange?.(key)
    },
    [onTabChange],
  )

  const items = useMemo(
    () => [
      {
        label: ALL_ITEM.key,
        key: ALL_ITEM.key,
      },
      ...mapTabsData(itemsTabs || EMPTY_TABS),
    ],
    [itemsTabs],
  )

  const renderCardItem = useCallback(
    (item: DataType) => {
      switch (mode) {
        case 'Product':
          return (
            <ProductCard
              loading={loading}
              product={item as Product}
              onReadDetail={() => onReadDetail(item.key)}
            />
          )
        case 'Pattern':
          return (
            <FreePatternCard
              loading={loading}
              pattern={item as Pattern}
              onReadDetail={() => onReadDetail(item.key)}
            />
          )
        default:
          return <BlogCard item={item as Post} onReadDetail={() => onReadDetail(item.key)} />
      }
    },
    [mode, loading, onReadDetail],
  )

  return (
    <div ref={containerRef} className={styles.dataList}>
      <Affix offsetTop={0} className={styles.affixSearchArea}>
        <div>
          <Flex className={styles.searchWrap} justify="space-between">
            <Search
              allowClear
              placeholder={tViewTable('search_placeholder')}
              style={SEARCH_INPUT_STYLE}
              onSearch={handleSearchBtn}
            />

            {isShowStatusFilter ? (
              <FreePatternStatus
                className={styles.largeScreen}
                defaultValue={TRANSLATION_STATUS.ALL}
                onChange={handleChangeStatus}
                options={TRANSLATION_OPTIONS}
              />
            ) : null}

            <DirectionGroup direction={direction} setDirection={setDirection} />
          </Flex>

          {isShowStatusFilter ? (
            <FreePatternStatus
              className={styles.smallScreen}
              defaultValue={TRANSLATION_STATUS.ALL}
              onChange={handleChangeStatus}
              options={TRANSLATION_OPTIONS}
            />
          ) : null}

          {isShowTabs && items ? (
            <CategoryMenu items={items} onClickMenu={handleClickMenu} />
          ) : null}
        </div>
      </Affix>

      <Spin spinning={loading} tip={t('loading')}>
        {direction === 'vertical' ? (
          <Flex vertical className="list-view">
            {dataSource
              ? dataSource.map((item, index) => (
                  <div className="list-view-item" key={`list-view-item-${index}`}>
                    <ListViewItem data={item} onReadDetail={() => onReadDetail(item.key)} />
                  </div>
                ))
              : null}
          </Flex>
        ) : (
          <Row gutter={GRID_GUTTER}>
            {dataSource
              ? dataSource.map((item, index) => (
                  <Col className="col-data" key={`freepattern_${index}`} xs={12} sm={8} lg={6}>
                    {renderCardItem(item)}
                  </Col>
                ))
              : null}
          </Row>
        )}

        {dataSource?.length > 0 ? (
          <Pagination
            className={`${styles.pagination} pagination`}
            responsive
            total={total}
            {...(pageIndex !== -1 ? { current: pageIndex + 1 } : {})}
            pageSize={pageSize}
            showSizeChanger
            showQuickJumper
            showTotal={showTotalItems}
            onChange={handlePageChange}
          />
        ) : (
          EMPTY_NODE
        )}
      </Spin>
    </div>
  )
}

export default ViewTable

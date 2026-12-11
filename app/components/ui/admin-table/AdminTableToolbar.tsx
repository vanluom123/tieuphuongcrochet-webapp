'use client'

import { useCallback, useEffect, useRef } from 'react'

import { PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import { Button, Col, Flex, Form, Input, Radio, Row, TreeSelect } from 'antd'

import FreePatternStatus from '@/app/components/features/patterns/TranslationStatusTag'
import { ALL_ITEM, TRANSLATION_OPTIONS, TRANSLATION_STATUS } from '@/app/lib/constants'
import { combineFilters } from '@/app/lib/utils/filter'

import type { RadioChangeEvent } from 'antd'
import type { SearchProps } from 'antd/es/input'
import type { SegmentedValue } from 'antd/es/segmented'
import type { DataNode } from 'rc-tree-select/lib/interface'
import type { SearchParams, TranslationStatus } from '@/app/lib/types'

const { Search } = Input

const DEBOUNCE_MS = 500
const DEFAULT_SEARCH_FIELDS = ['name']

const INITIAL_FILTERS: FilterState = {
  status: '',
  search: '',
  categoryId: '',
  isHome: ALL_ITEM.key,
}

const INITIAL_FORM_VALUES = {
  isHome: ALL_ITEM.key,
  status: TRANSLATION_STATUS.ALL,
} as const

const STATUS_FILTER_OPTIONS: TranslationStatus[] = [
  ...TRANSLATION_OPTIONS,
  {
    label: TRANSLATION_STATUS.NONE,
    value: 'NONE',
  },
]

const FORM_STYLE = { flex: 'min-content' } as const
const FULL_WIDTH_STYLE = { width: '100%' } as const
const RESET_BUTTON_STYLE = { textAlign: 'center', width: '120px' } as const
const RELOAD_ICON = <ReloadOutlined />
const PLUS_ICON = <PlusOutlined />

interface SearchTableProps {
  onAddNew: () => void
  onSearch?: SearchProps['onSearch']
  onSearchChange?: (searchParams: SearchParams) => void
  textAddNew?: string
  loading?: boolean
  isShowFilter?: boolean
  isShowSearch?: boolean
  isShowAddNew?: boolean
  searchFields?: string[]
  isShowStatusFilter?: boolean
  categories?: DataNode[]
}

interface FilterState {
  status: string
  search: string
  categoryId: string
  isHome: string
}

const SearchTable = ({
  onAddNew,
  onSearch,
  onSearchChange,
  textAddNew,
  loading,
  isShowFilter,
  isShowSearch = true,
  isShowAddNew = true,
  searchFields = DEFAULT_SEARCH_FIELDS,
  isShowStatusFilter,
  categories,
}: SearchTableProps) => {
  const [form] = Form.useForm()
  const filtersRef = useRef<FilterState>({ ...INITIAL_FILTERS })
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const categoryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
      if (categoryTimerRef.current) clearTimeout(categoryTimerRef.current)
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
    }
  }, [])

  const emitSearchChange = useCallback(
    (nextSearchParams: SearchParams) => {
      onSearchChange?.(nextSearchParams)
    },
    [onSearchChange],
  )

  const handleSearchText: SearchProps['onSearch'] = useCallback(
    (value: string) => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current)
      }
      searchTimerRef.current = setTimeout(() => {
        if (onSearch) {
          onSearch(value)
          return
        }
        const nextFilters: FilterState = {
          ...filtersRef.current,
          search: value,
        }
        filtersRef.current = nextFilters
        const combined = combineFilters({
          ...nextFilters,
          searchFields,
        })
        emitSearchChange({
          categoryId: nextFilters.categoryId,
          filter: combined,
        })
      }, DEBOUNCE_MS)
    },
    [onSearch, searchFields, emitSearchChange],
  )

  const handleChangeCategory = useCallback(
    (key: string) => {
      if (categoryTimerRef.current) {
        clearTimeout(categoryTimerRef.current)
      }
      categoryTimerRef.current = setTimeout(() => {
        const categoryId = key ?? ''
        const nextFilters: FilterState = {
          ...filtersRef.current,
          categoryId,
        }
        filtersRef.current = nextFilters
        const combined = combineFilters({
          ...nextFilters,
          searchFields,
        })
        emitSearchChange({
          categoryId,
          filter: combined,
        })
      }, DEBOUNCE_MS)
    },
    [searchFields, emitSearchChange],
  )

  const handleChangeStatus = useCallback(
    (value: SegmentedValue) => {
      if (statusTimerRef.current) {
        clearTimeout(statusTimerRef.current)
      }
      statusTimerRef.current = setTimeout(() => {
        const nextFilters: FilterState = {
          ...filtersRef.current,
          status: String(value),
        }
        filtersRef.current = nextFilters
        const combined = combineFilters({
          ...nextFilters,
          searchFields,
        })
        emitSearchChange({
          categoryId: nextFilters.categoryId,
          filter: combined,
        })
      }, DEBOUNCE_MS)
    },
    [searchFields, emitSearchChange],
  )

  const handleChangeRadio = useCallback(
    (e: RadioChangeEvent): void => {
      const rawValue: unknown = e.target.value
      const isHome = rawValue === ALL_ITEM.key ? ALL_ITEM.key : String(Boolean(rawValue))
      const nextFilters: FilterState = {
        ...filtersRef.current,
        isHome,
      }
      filtersRef.current = nextFilters
      const combined = combineFilters({
        ...nextFilters,
        searchFields,
      })
      emitSearchChange({
        categoryId: nextFilters.categoryId,
        filter: combined,
      })
    },
    [searchFields, emitSearchChange],
  )

  const handleReset = useCallback((): void => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    if (categoryTimerRef.current) clearTimeout(categoryTimerRef.current)
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current)

    form.resetFields()
    filtersRef.current = { ...INITIAL_FILTERS }
    emitSearchChange({
      categoryId: '',
      filter: '',
    })
  }, [form, emitSearchChange])

  return (
    <Flex gap="small" wrap="wrap" className="search-table" justify="space-between">
      {isShowSearch ? (
        <Form
          name="search-form"
          layout="vertical"
          labelWrap
          form={form}
          initialValues={INITIAL_FORM_VALUES}
          style={FORM_STYLE}
        >
          <Row style={FULL_WIDTH_STYLE} gutter={12} className="search">
            <Col xs={24} md={12} xl={12} xxl={6}>
              <Form.Item name="searchText">
                <Search
                  allowClear
                  size="large"
                  placeholder="Search"
                  onSearch={handleSearchText}
                  loading={loading}
                  enterButton
                  className="input-search"
                />
              </Form.Item>
            </Col>
            {isShowFilter ? (
              <>
                <Col xs={24} md={12} xl={12} xxl={4}>
                  <Form.Item name="categoryId">
                    <TreeSelect
                      allowClear
                      placeholder="Categories"
                      treeData={categories}
                      onChange={handleChangeCategory}
                    />
                  </Form.Item>
                </Col>
                {isShowStatusFilter ? (
                  <Col xs={24} lg={17} xl={13} xxl={9}>
                    <Form.Item name="status">
                      <FreePatternStatus
                        className="large-screen"
                        options={STATUS_FILTER_OPTIONS}
                        onChange={handleChangeStatus}
                      />
                    </Form.Item>
                  </Col>
                ) : null}
                <Col xs={24} lg={7} xl={7} xxl={2}>
                  <Form.Item name="isHome" label="Show on home:">
                    <Radio.Group onChange={handleChangeRadio}>
                      <Radio value={ALL_ITEM.key}>All</Radio>
                      <Radio value={true}>Yes</Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col xs={24} xl={4} xxl={3}>
                  <span>
                    <Button
                      style={RESET_BUTTON_STYLE}
                      danger
                      shape="default"
                      icon={RELOAD_ICON}
                      htmlType="reset"
                      onClick={handleReset}
                    >
                      Reset
                    </Button>
                  </span>
                </Col>
              </>
            ) : null}
          </Row>
        </Form>
      ) : null}
      {isShowAddNew ? (
        <Button type="primary" onClick={onAddNew} icon={PLUS_ICON}>
          {textAddNew || 'Add new'}
        </Button>
      ) : null}
    </Flex>
  )
}

export default SearchTable

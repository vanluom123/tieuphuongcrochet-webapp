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
import type { SearchParams } from '@/app/lib/types'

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

const DEBOUNCE_MS = 500

const INITIAL_FILTERS: FilterState = {
  status: '',
  search: '',
  categoryId: '',
  isHome: ALL_ITEM.key,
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
  searchFields = ['name'],
  isShowStatusFilter,
  categories,
}: SearchTableProps) => {
  const { Search } = Input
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

  const handleChangeRadio = (e: RadioChangeEvent): void => {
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
  }

  const handleReset = (): void => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    if (categoryTimerRef.current) clearTimeout(categoryTimerRef.current)
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current)

    form.resetFields()
    filtersRef.current = { ...INITIAL_FILTERS }
    emitSearchChange({
      categoryId: '',
      filter: '',
    })
  }

  return (
    <Flex gap="small" wrap="wrap" className="search-table" justify="space-between">
      {isShowSearch && (
        <Form
          name="search-form"
          layout="vertical"
          labelWrap
          form={form}
          initialValues={{
            isHome: ALL_ITEM.key,
            status: TRANSLATION_STATUS.ALL,
          }}
          style={{ flex: 'min-content' }}
        >
          <Row style={{ width: '100%' }} gutter={12} className="search">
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
            {isShowFilter && (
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
                {isShowStatusFilter && (
                  <Col xs={24} lg={17} xl={13} xxl={9}>
                    <Form.Item name="status">
                      <FreePatternStatus
                        className="large-screen"
                        options={[
                          ...TRANSLATION_OPTIONS,
                          {
                            label: TRANSLATION_STATUS.NONE,
                            value: 'NONE',
                          },
                        ]}
                        onChange={handleChangeStatus}
                      />
                    </Form.Item>
                  </Col>
                )}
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
                      style={{ textAlign: 'center', width: '120px' }}
                      danger
                      shape="default"
                      icon={<ReloadOutlined />}
                      htmlType="reset"
                      onClick={handleReset}
                    >
                      Reset
                    </Button>
                  </span>
                </Col>
              </>
            )}
          </Row>
        </Form>
      )}
      {isShowAddNew && (
        <Button type="primary" onClick={onAddNew} icon={<PlusOutlined />}>
          {textAddNew || 'Add new'}
        </Button>
      )}
    </Flex>
  )
}

export default SearchTable

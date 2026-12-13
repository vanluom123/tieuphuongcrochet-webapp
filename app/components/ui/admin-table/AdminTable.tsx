'use client'

import Image from 'next/image'

import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { Button, Space, Table } from 'antd'
import { useTranslations } from 'next-intl'

import { IMAGE_FALLBACK } from '@/app/lib/constants'
import { modal } from '@/app/lib/notify'
import { computePaging, getCurrentDate } from '@/app/lib/utils'

import type { SyntheticEvent } from 'react'
import type { TablePaginationConfig, TableProps } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { DataType } from '@/app/lib/types'

const PAGE_SIZE_OPTIONS = [10, 20, 50]
const EDIT_BUTTON_STYLE = { marginRight: '10px' } as const
const FULL_WIDTH_STYLE = { width: '100%' } as const
const EDIT_ICON = <EditOutlined />
const DELETE_ICON = <DeleteOutlined />

const showTotalItems = (total: number, range: [number, number]): string =>
  `${range[0]}-${range[1]} of ${total} items`

export interface AdminTableRecord {
  key?: string | number
  id?: string | number
  name?: string
  src?: string
  createdDate?: string
}

interface DataTableProps<TRecord extends AdminTableRecord = DataType> extends Omit<
  TableProps<TRecord>,
  'onChange'
> {
  pageSize?: number
  pageIndex?: number
  onEditRecord(key: string | number, record: TRecord): void
  onDeleteRecord: (key: string | number) => void | Promise<void>
  customColumns?: ColumnsType<TRecord>
  isShowImage?: boolean
  visiblePagination?: boolean
  totalPageSize?: number
  onPageChange?: (page: number, pageSize: number) => void
  onShowSizeChange?: (current: number, size: number) => void
  onTableChange?: TableProps<TRecord>['onChange']
}

const showConfirmDelete = (
  recordKey: string | number,
  onDelete: (key: string | number) => void | Promise<void>,
): void => {
  modal.confirm({
    title: 'Do you want to delete this item?',
    okText: 'Yes',
    cancelText: 'No',
    async onOk() {
      await onDelete(recordKey)
    },
  })
}

const handleImageError = (event: SyntheticEvent<HTMLImageElement>): void => {
  const image = event.currentTarget
  if (image.dataset.fallbackApplied === 'true') {
    return
  }
  image.dataset.fallbackApplied = 'true'
  image.src = IMAGE_FALLBACK
}

const DataTable = <TRecord extends AdminTableRecord = DataType>({
  dataSource,
  customColumns,
  isShowImage,
  visiblePagination,
  totalPageSize,
  pageSize = 0,
  pageIndex = 0,
  onEditRecord,
  onDeleteRecord,
  onPageChange,
  onShowSizeChange,
  onTableChange,
  ...restProps
}: DataTableProps<TRecord>) => {
  const t = useTranslations('DataTable')
  const hasRows = Boolean(dataSource && dataSource.length > 0)

  const colNumberIndex: ColumnsType<TRecord>[number] = {
    title: '#',
    align: 'center',
    key: 'numberIndex',
    render: (_value, _row, index) => computePaging({ pageIndex, pageSize, currentIndex: index }),
    width: '80px',
  }

  const defaultColumns: ColumnsType<TRecord> = [
    colNumberIndex,
    {
      title: t('name'),
      dataIndex: 'name',
    },
    {
      title: t('created_date'),
      dataIndex: 'createdDate',
      render: (value: string | number | Date | undefined) => (value ? getCurrentDate(value) : null),
    },
    {
      title: t('action'),
      dataIndex: 'action',
      key: 'x',
      width: '110px',
      render: (_value, record) => {
        const recordKey = record.key ?? record.id ?? ''
        return hasRows ? (
          <>
            <Button
              style={EDIT_BUTTON_STYLE}
              shape="circle"
              icon={EDIT_ICON}
              onClick={() => onEditRecord(recordKey, record)}
            />
            <Button
              shape="circle"
              icon={DELETE_ICON}
              onClick={() => showConfirmDelete(recordKey, onDeleteRecord)}
            />
          </>
        ) : null
      },
    },
  ]

  const imageColumn: ColumnsType<TRecord>[number] = {
    title: t('image'),
    dataIndex: 'imgUrl',
    width: '120px',
    render: (_value, record) => (
      <Image
        width={88}
        height={88}
        src={record.src || IMAGE_FALLBACK}
        onError={handleImageError}
        alt={record.name || 'image fallback'}
      />
    ),
  }

  const columns: ColumnsType<TRecord> = customColumns
    ? [
        colNumberIndex,
        ...(isShowImage ? [imageColumn] : []),
        {
          title: t('name'),
          dataIndex: 'name',
        },
        ...customColumns,
        {
          title: t('action'),
          dataIndex: 'action',
          key: 'x',
          width: '120px',
          render: (_value, record) => {
            const recordKey = record.key ?? record.id ?? ''
            return hasRows ? (
              <Space className="justify-center" size="small" wrap style={FULL_WIDTH_STYLE}>
                <Button
                  shape="circle"
                  icon={EDIT_ICON}
                  onClick={() => onEditRecord(recordKey, record)}
                />
                <Button
                  shape="circle"
                  icon={DELETE_ICON}
                  onClick={() => showConfirmDelete(recordKey, onDeleteRecord)}
                />
              </Space>
            ) : null
          },
        },
      ]
    : defaultColumns

  const paginationProps: false | TablePaginationConfig = visiblePagination
    ? {
        pageSizeOptions: PAGE_SIZE_OPTIONS,
        showSizeChanger: true,
        showQuickJumper: true,
        pageSize,
        ...(pageIndex !== -1 ? { current: pageIndex + 1 } : {}),
        ...(totalPageSize !== -1 ? { total: totalPageSize } : {}),
        ...(onPageChange ? { onChange: onPageChange } : {}),
        ...(onShowSizeChange ? { onShowSizeChange } : {}),
        showTotal: showTotalItems,
      }
    : false

  return (
    <Table<TRecord>
      bordered
      dataSource={dataSource}
      columns={columns}
      pagination={paginationProps}
      onChange={onTableChange}
      {...restProps}
    />
  )
}

export default DataTable

'use client'

import React, { memo, useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'

import { ExclamationCircleFilled, PlusOutlined } from '@ant-design/icons'
import { Col, Empty, FloatButton, Pagination, Row, Spin } from 'antd'
import { useTranslations } from 'next-intl'

import FreePatternCard from '@/app/components/features/patterns/PatternCard'
import { ROUTE_PATH } from '@/app/lib/constants'
import { modal, notification } from '@/app/lib/notify'
import { deleteUserPattern, fetchUserPatterns } from '@/app/lib/services/profileService'
import { initialListParams } from '@/app/lib/types'

import type { RowProps } from 'antd'
import type { IResponseList, Pattern } from '@/app/lib/types'

import styles from './ProfileShared.module.scss'

const FreePatternFormModal = dynamic(() => import('./FreePatternFormModal'), { ssr: false })

const GRID_GUTTER: RowProps['gutter'] = [
  { xs: 8, sm: 16, xl: 24 },
  { xs: 12, sm: 16, xl: 24 },
]
const EMPTY_NODE = <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
const PLUS_ICON = <PlusOutlined />

const showTotalItems = (total: number, range: [number, number]): string =>
  `${range[0]}-${range[1]} of ${total} items`

interface FreePatternsProps {
  isCreator: boolean
  userId: string
}

const FreePatterns = ({ isCreator, userId }: FreePatternsProps) => {
  const t = useTranslations('Profile')
  const router = useRouter()
  const [patterns, setPatterns] = useState<IResponseList<Pattern>>({
    data: [],
    totalRecords: 0,
  })
  const [modalData, setModalData] = useState({
    open: false,
    id: '',
  })
  const [params, setParams] = useState(initialListParams)
  const [refreshTick, setRefreshTick] = useState(0)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  const queryKey = `${userId}:${params.pageNo}:${params.pageSize}:${params.sortBy ?? ''}:${params.sortDir ?? ''}:${params.filter}:${refreshTick}`
  const loading = loadedKey !== queryKey

  useEffect(() => {
    let cancelled = false
    fetchUserPatterns(userId, params)
      .then(({ data, totalRecords }) => {
        if (!cancelled) {
          setPatterns({
            data,
            totalRecords,
          })
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          notification.error({
            message: t('patterns.load_error'),
            description: error instanceof Error ? error.message : undefined,
          })
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedKey(queryKey)
        }
      })

    return () => {
      cancelled = true
    }
  }, [userId, params, queryKey, t])

  const onRefreshData = useCallback(() => {
    setRefreshTick((prev) => prev + 1)
  }, [])

  const onViewPattern = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.FREEPATTERNS}/${id}`)
    },
    [router],
  )

  const onDeletePattern = useCallback(
    (id: string | number) => {
      deleteUserPattern(id.toString())
        .then(() => {
          notification.success({
            message: t('patterns.delete_success'),
          })
          onRefreshData()
        })
        .catch((error: unknown) => {
          notification.error({
            message: t('patterns.delete_error'),
            description: error instanceof Error ? error.message : undefined,
          })
        })
    },
    [t, onRefreshData],
  )

  const showDeleteConfirm = useCallback(
    (id: string | number) => {
      modal.confirm({
        title: t('patterns.delete_confirm_title'),
        icon: <ExclamationCircleFilled />,
        content: t('patterns.delete_confirm_content'),
        okText: t('patterns.yes'),
        okType: 'danger',
        cancelText: t('patterns.no'),
        onOk() {
          onDeletePattern(id)
        },
      })
    },
    [t, onDeletePattern],
  )

  const onAddPattern = useCallback(() => {
    setModalData({ open: true, id: '' })
  }, [])

  const onEditPattern = useCallback((id: string | number) => {
    setModalData({ open: true, id: `${id}` })
  }, [])

  const onChange = useCallback((page: number, pageSize: number) => {
    setParams((prevParams) => ({
      ...prevParams,
      pageNo: page - 1,
      pageSize,
    }))
  }, [])

  return (
    <Spin spinning={loading} size="large">
      <div className={styles.patternsTab}>
        {patterns.totalRecords > 0 ? (
          <div>
            <Row gutter={GRID_GUTTER}>
              {patterns.data.map((pattern, index) => (
                <Col xs={12} sm={8} lg={6} key={pattern.id ?? index}>
                  <FreePatternCard
                    isShowActions={isCreator}
                    pattern={{ ...pattern, src: pattern.fileContent || '' }}
                    onReadDetail={() => onViewPattern(pattern.id || '')}
                    onDelete={() => showDeleteConfirm(pattern.id || '')}
                    onEdit={() => onEditPattern(pattern.id || '')}
                  />
                </Col>
              ))}
            </Row>
            <Pagination
              className="pagination"
              responsive
              total={patterns.totalRecords}
              {...(params.pageNo !== -1 ? { current: params.pageNo + 1 } : {})}
              pageSize={params.pageSize}
              showSizeChanger
              showQuickJumper
              showTotal={showTotalItems}
              onChange={onChange}
            />
          </div>
        ) : (
          EMPTY_NODE
        )}
      </div>
      {isCreator ? (
        <FloatButton
          type="primary"
          className="float-btn-center-bottom"
          aria-label={t('patterns.add')}
          icon={PLUS_ICON}
          onClick={onAddPattern}
        />
      ) : null}
      {isCreator && modalData.open ? (
        <FreePatternFormModal
          key={userId}
          draftOwnerId={userId}
          modalData={modalData}
          setModalData={setModalData}
          onRefreshData={onRefreshData}
        />
      ) : null}
    </Spin>
  )
}

export default memo(FreePatterns)

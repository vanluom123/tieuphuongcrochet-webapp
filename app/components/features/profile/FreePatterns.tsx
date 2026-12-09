'use client'

import React, { memo, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { ExclamationCircleFilled, PlusOutlined } from '@ant-design/icons'
import { Col, Empty, FloatButton, Pagination, Row, Spin } from 'antd'
import { useTranslations } from 'next-intl'

import FreePatternCard from '@/app/components/features/patterns/PatternCard'
import { ROUTE_PATH } from '@/app/lib/constants'
import { modal, notification } from '@/app/lib/notify'
import { deleteUserPattern, fetchUserPatterns } from '@/app/lib/services/profileService'
import { initialListParams } from '@/app/lib/types'

import FreePatternFormModal from './FreePatternFormModal'

import type { IResponseList, Pattern } from '@/app/lib/types'

import styles from './ProfileShared.module.scss'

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

  const onRefreshData = () => {
    setRefreshTick((prev) => prev + 1)
  }

  const onViewPattern = (id: string | number) => {
    router.push(`${ROUTE_PATH.FREEPATTERNS}/${id}`)
  }

  const onDeletePattern = (id: string | number) => {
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
  }

  const showDeleteConfirm = (id: string | number) => {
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
  }

  const onAddPattern = () => {
    setModalData({ open: true, id: '' })
  }

  const onEditPattern = (id: string | number) => {
    setModalData({ open: true, id: `${id}` })
  }

  const onChange = (page: number, pageSize: number) => {
    setParams((prevParams) => ({
      ...prevParams,
      pageNo: page - 1,
      pageSize,
    }))
  }

  return (
    <Spin spinning={loading} size="large">
      <div className={styles.patternsTab}>
        {patterns.totalRecords > 0 ? (
          <div>
            <Row
              gutter={[
                { xs: 8, sm: 16, xl: 24 },
                { xs: 12, sm: 16, xl: 24 },
              ]}
            >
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
              showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              onChange={onChange}
            />
          </div>
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </div>
      {isCreator && (
        <FloatButton
          type="primary"
          className="float-btn-center-bottom"
          tooltip={<div>{t('patterns.add')}</div>}
          icon={<PlusOutlined />}
          onClick={onAddPattern}
        />
      )}
      <FreePatternFormModal
        modalData={modalData}
        setModalData={setModalData}
        onRefreshData={onRefreshData}
      />
    </Spin>
  )
}

export default memo(FreePatterns)

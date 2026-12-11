'use client'

import React, { memo, useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Col, Empty, Pagination, Row, Spin } from 'antd'

import FreePatternCard from '@/app/components/features/patterns/PatternCard'
import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchLikedFreePatterns } from '@/app/lib/services/profileService'
import { initialListParams } from '@/app/lib/types'

import type { RowProps } from 'antd'
import type { IResponseList, Pattern } from '@/app/lib/types'

import styles from './ProfileShared.module.scss'

const GRID_GUTTER: RowProps['gutter'] = [
  { xs: 8, sm: 16, xl: 24 },
  { xs: 12, sm: 16, xl: 24 },
]
const EMPTY_NODE = <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />

const showTotalItems = (total: number, range: [number, number]): string =>
  `${range[0]}-${range[1]} of ${total} items`

interface LikedPatternsProps {
  userId: string
}

const LikedPatterns = ({ userId }: LikedPatternsProps) => {
  const router = useRouter()
  const [patterns, setPatterns] = useState<IResponseList<Pattern>>({
    data: [],
    totalRecords: 0,
  })
  const [params, setParams] = useState(initialListParams)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  const queryKey = `${userId}:${params.pageNo}:${params.pageSize}:${params.sortBy ?? ''}:${params.sortDir ?? ''}:${params.filter}`
  const loading = loadedKey !== queryKey

  useEffect(() => {
    let cancelled = false
    fetchLikedFreePatterns(userId, params)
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
          console.error('Error fetching liked patterns:', error)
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
  }, [userId, params, queryKey])

  const onViewPattern = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.FREEPATTERNS}/${id}`)
    },
    [router],
  )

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
                    pattern={{ ...pattern, src: pattern.fileContent || '' }}
                    onReadDetail={() => onViewPattern(pattern.id || '')}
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
    </Spin>
  )
}

export default memo(LikedPatterns)

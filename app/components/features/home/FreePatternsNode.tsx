'use client'

import React, { memo, useCallback } from 'react'
import { useRouter } from 'next/navigation'

import { Col, Empty, Row } from 'antd'

import FreePatternCard from '@/app/components/features/patterns/PatternCard'
import HeaderPart from '@/app/components/layout/section-heading'
import ReadMoreBtn from '@/app/components/ui/read-more'
import { ROUTE_PATH } from '@/app/lib/constants'

import type { RowProps } from 'antd'
import type { Pattern } from '@/app/lib/types'

import styles from './Home.module.scss'

const GRID_GUTTER: RowProps['gutter'] = [
  { xs: 8, sm: 16, xl: 24 },
  { xs: 12, sm: 16, xl: 24 },
]
const EMPTY_NODE = <Empty styles={{ image: { height: 80 } }} image={Empty.PRESENTED_IMAGE_SIMPLE} />

const FreePatternsNode = ({ patterns }: { patterns: Pattern[] }) => {
  const router = useRouter()
  const onViewPattern = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.FREEPATTERNS}/${id}`)
    },
    [router],
  )

  return (
    <div className="patterns">
      <HeaderPart
        titleId="Home.FreePattern.title"
        descriptionId="Home.FreePattern.description"
        isShowDivider
      />
      <Row gutter={GRID_GUTTER}>
        {patterns.map((pattern, index) => (
          <Col key={`freepattern_${index}`} xs={12} sm={8} lg={6}>
            <FreePatternCard
              pattern={pattern}
              onReadDetail={() => onViewPattern(pattern.id || '')}
            />
          </Col>
        ))}
      </Row>
      {patterns?.length > 0 ? (
        <div className={styles.readMore}>
          <ReadMoreBtn path={ROUTE_PATH.FREEPATTERNS} />
        </div>
      ) : (
        EMPTY_NODE
      )}
    </div>
  )
}

export default memo(FreePatternsNode)

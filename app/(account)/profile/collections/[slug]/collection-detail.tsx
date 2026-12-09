'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { HomeOutlined } from '@ant-design/icons'
import { Breadcrumb, Button, Col, Empty, Row, Spin, Typography } from 'antd'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import FreePatternCard from '@/app/components/features/patterns/PatternCard'
import { ROUTE_PATH } from '@/app/lib/constants'
import {
  fetchCollectionById,
  fetchFreePatternsByCollection,
} from '@/app/lib/services/profileService'
import { initialListParams } from '@/app/lib/types'

import type { Collection, IResponseList, Pattern } from '@/app/lib/types'

import styles from '@/app/components/features/profile/ProfileShared.module.scss'

const { Title, Paragraph } = Typography

interface CollectionDetailProps {
  params: {
    slug: string
  }
}

const CollectionDetail = ({ params }: CollectionDetailProps) => {
  const { data: session, status } = useSession()
  const router = useRouter()
  const t = useTranslations('Profile')
  const collectionId = params.slug

  const [patterns, setPatterns] = useState<IResponseList<Pattern>>({
    data: [],
    totalRecords: 0,
  })
  const [collection, setCollection] = useState<Collection>()
  const [fetchCount, setFetchCount] = useState(0)
  const [fetchVersion, setFetchVersion] = useState(0)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  const userId = session?.user?.id
  const queryKey = userId && collectionId ? `${userId}:${collectionId}:${fetchVersion}` : null
  const loading = status === 'loading' || (queryKey !== null && loadedKey !== queryKey)

  useEffect(() => {
    if (!userId || !collectionId || !queryKey) return

    let cancelled = false
    Promise.all([
      fetchCollectionById(userId, collectionId),
      fetchFreePatternsByCollection(userId, collectionId, initialListParams),
    ])
      .then(([colData, patternsData]) => {
        if (cancelled) return
        setCollection(colData.data)
        setPatterns({
          data: (patternsData.data as Pattern[]) || [],
          totalRecords: patternsData.totalRecords || 0,
        })
        setFetchCount((prev) => prev + 1)
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          console.error('Error loading collection data:', error)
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
  }, [userId, collectionId, queryKey])

  const onViewPattern = (id: string | number) => {
    router.push(`${ROUTE_PATH.FREEPATTERNS}/${id}`)
  }

  const resetData = () => {
    setCollection(undefined)
    setPatterns({ data: [], totalRecords: 0 })
    setFetchCount(0)
    setFetchVersion((prev) => prev + 1)
  }

  return (
    <Spin spinning={loading} size="large">
      <div className={styles.collectionDetailContainer}>
        <Breadcrumb
          className="mb-4"
          items={[
            {
              title: (
                <Link href={ROUTE_PATH.HOME}>
                  <HomeOutlined />
                </Link>
              ),
            },
            {
              title: (
                <Link href={`${ROUTE_PATH.PROFILE}/${collection?.userId}`}>
                  {t('breadcrumb.profile')}
                </Link>
              ),
            },
            {
              title: t('breadcrumb.collections'),
            },
            {
              title: collection?.name || t('collections.loading'),
            },
          ]}
        />

        {collection && (
          <div className={`${styles.collectionHeader} mb-6`}>
            <div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
            >
              <div style={{ flex: 1 }}>
                <Title level={2}>
                  {collection.name}
                  <span style={{ fontSize: '14px', color: '#666', marginLeft: '10px' }}>
                    (Fetch count: {fetchCount})
                  </span>
                </Title>
                <Paragraph>{collection.description}</Paragraph>
              </div>
              <Button
                type="default"
                size="small"
                onClick={resetData}
                style={{ marginLeft: '20px' }}
              >
                Reset Data
              </Button>
            </div>
          </div>
        )}

        <div>
          {patterns.data.length > 0 ? (
            <Row gutter={[16, 16]}>
              {patterns.data.map((pattern) => (
                <Col xs={24} sm={12} md={8} lg={6} key={pattern.id}>
                  <FreePatternCard
                    pattern={pattern}
                    onReadDetail={() => onViewPattern(pattern.id || '')}
                  />
                </Col>
              ))}
            </Row>
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={t('collections.no_patterns')}
            />
          )}
        </div>
      </div>
    </Spin>
  )
}

export default CollectionDetail

'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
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

import type { Collection, DataType, IResponseList, Pattern } from '@/app/lib/types'
import type { BreadcrumbProps } from 'antd'

import sharedStyles from '@/app/components/features/profile/ProfileShared.module.scss'
import styles from './CollectionDetail.module.scss'

const { Title, Paragraph } = Typography

const PATTERN_GRID_GUTTER: [number, number] = [16, 16]
const HOME_BREADCRUMB_LINK = (
  <Link href={ROUTE_PATH.HOME} aria-label="Home">
    <HomeOutlined />
  </Link>
)
const EMPTY_PATTERNS_STATE: IResponseList<Pattern> = {
  data: [],
  totalRecords: 0,
}

interface CollectionDetailProps {
  readonly collectionId: string
}

const CollectionDetail = ({ collectionId }: CollectionDetailProps) => {
  const { data: session, status } = useSession()
  const router = useRouter()
  const t = useTranslations('Profile')

  const [patterns, setPatterns] = useState<IResponseList<Pattern>>(EMPTY_PATTERNS_STATE)
  const [collection, setCollection] = useState<Collection>()
  const [fetchCount, setFetchCount] = useState(0)
  const [fetchVersion, setFetchVersion] = useState(0)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)

  const userId = session?.user?.id
  const queryKey = userId && collectionId ? `${userId}:${collectionId}:${fetchVersion}` : null
  const isLoading = status === 'loading' || (queryKey !== null && loadedKey !== queryKey)
  const profileUserId = collection?.userId ?? userId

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
          data: toPatterns(patternsData.data),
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

  const breadcrumbItems = useMemo<BreadcrumbProps['items']>(
    () => [
      { title: HOME_BREADCRUMB_LINK },
      {
        title: profileUserId ? (
          <Link href={`${ROUTE_PATH.PROFILE}/${profileUserId}`}>{t('breadcrumb.profile')}</Link>
        ) : (
          t('breadcrumb.profile')
        ),
      },
      { title: t('breadcrumb.collections') },
      { title: collection?.name || t('collections.loading') },
    ],
    [profileUserId, collection?.name, t],
  )

  const handleViewPattern = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.FREEPATTERNS}/${id}`)
    },
    [router],
  )

  const handleResetData = useCallback(() => {
    setCollection(undefined)
    setPatterns(EMPTY_PATTERNS_STATE)
    setFetchCount(0)
    setFetchVersion((prev) => prev + 1)
  }, [])

  return (
    <Spin spinning={isLoading} size="large">
      <div className={sharedStyles.collectionDetailContainer}>
        <Breadcrumb className="mb-4" items={breadcrumbItems} />

        {collection ? (
          <div className={`${sharedStyles.collectionHeader} mb-6`}>
            <div className={styles.headerRow}>
              <div className={styles.headerMeta}>
                <Title level={2}>
                  {collection.name}
                  <span className={styles.fetchCount}>(Fetch count: {fetchCount})</span>
                </Title>
                <Paragraph>{collection.description}</Paragraph>
              </div>
              <Button
                type="default"
                size="small"
                onClick={handleResetData}
                className={styles.resetButton}
              >
                Reset Data
              </Button>
            </div>
          </div>
        ) : null}

        <div>
          {patterns.data.length > 0 ? (
            <Row gutter={PATTERN_GRID_GUTTER}>
              {patterns.data.map((pattern) => (
                <Col xs={24} sm={12} md={8} lg={6} key={pattern.id}>
                  <FreePatternCard
                    pattern={pattern}
                    onReadDetail={() => handleViewPattern(pattern.id ?? '')}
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

function toPatterns(items: DataType[] | undefined): Pattern[] {
  if (!items || items.length === 0) return []
  return items.map((item) => ({
    ...(item as Pattern),
    src: item.src ?? '',
  }))
}

export default CollectionDetail

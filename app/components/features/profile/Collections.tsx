'use client'

import React, { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'

import { ExclamationCircleFilled, LeftOutlined, PlusOutlined } from '@ant-design/icons'
import { Col, Empty, FloatButton, Row, Spin, Typography } from 'antd'
import { useTranslations } from 'next-intl'

import FreePatternCard from '@/app/components/features/patterns/PatternCard'
import { ROUTE_PATH } from '@/app/lib/constants'
import { modal, notification } from '@/app/lib/notify'
import {
  deleteCollection,
  fetchCollectionById,
  fetchFreePatternsByCollection,
  fetchUserCollections,
} from '@/app/lib/services/profileService'
import { initialListParams } from '@/app/lib/types'

import CollectionCard from './CollectionCard'

import type { Collection, IResponseList, Pattern } from '@/app/lib/types'

import styles from './ProfileShared.module.scss'

const CollectionFormModal = dynamic(() => import('./CollectionFormModal'), { ssr: false })

const { Title, Paragraph } = Typography

const GRID_GUTTER: [number, number] = [16, 16]
const PLUS_ICON = <PlusOutlined />
const LEFT_ICON = <LeftOutlined />

interface CollectionProps {
  isCreator: boolean
  userId: string
}

const Collections = ({ isCreator, userId }: CollectionProps) => {
  const t = useTranslations('Profile')
  const router = useRouter()

  const [collections, setCollections] = useState<Collection[]>([])
  const [modalData, setModalData] = useState({
    open: false,
    id: '',
  })
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const [selectedCollection, setSelectedCollection] = useState<string | null>(null)
  const [collectionDetail, setCollectionDetail] = useState<Collection | null>(null)
  const [patterns, setPatterns] = useState<IResponseList<Pattern>>({
    data: [],
    totalRecords: 0,
  })
  const [patternParams] = useState(initialListParams)

  const loading = loadedUserId !== userId || actionLoading

  useEffect(() => {
    let cancelled = false
    fetchUserCollections(userId)
      .then((data) => {
        if (!cancelled) {
          setCollections(data)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          console.error('Error loading collections:', error)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedUserId(userId)
        }
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  const loadCollections = useCallback(async () => {
    setActionLoading(true)
    try {
      const data = await fetchUserCollections(userId)
      setCollections(data)
    } catch (error: unknown) {
      console.error('Error loading collections:', error)
    } finally {
      setActionLoading(false)
    }
  }, [userId])

  const loadCollectionDetail = useCallback(
    async (collectionId: string) => {
      setActionLoading(true)
      try {
        const [colData, patternsData] = await Promise.all([
          fetchCollectionById(userId, collectionId),
          fetchFreePatternsByCollection(userId, collectionId, patternParams),
        ])

        setCollectionDetail(colData.data)
        setPatterns({
          data: (patternsData.data as Pattern[]) || [],
          totalRecords: patternsData.totalRecords || 0,
        })
      } catch (error: unknown) {
        console.error('Error loading collection detail:', error)
        setPatterns({ data: [], totalRecords: 0 })
      } finally {
        setActionLoading(false)
      }
    },
    [userId, patternParams],
  )

  const onViewCollection = useCallback(
    (id: string) => {
      setSelectedCollection(id)
      void loadCollectionDetail(id)
    },
    [loadCollectionDetail],
  )

  const handlePatternRemoved = useCallback(() => {
    if (selectedCollection) {
      void loadCollectionDetail(selectedCollection)
      void loadCollections()
    }
  }, [selectedCollection, loadCollectionDetail, loadCollections])

  const handleBackToCollections = useCallback(() => {
    void loadCollections()
    setSelectedCollection(null)
    setCollectionDetail(null)
  }, [loadCollections])

  const onAddCollection = useCallback(() => {
    setModalData({ open: true, id: '' })
  }, [])

  const onRefreshData = useCallback(() => {
    void loadCollections()
  }, [loadCollections])

  const onDeleteCollection = useCallback(
    (id: string) => {
      if (id) {
        deleteCollection(id)
          .then((res) => {
            if (res.success) {
              notification.success({
                message: 'Success',
                description: 'Delete collection successfully',
              })
              onRefreshData()
            } else {
              notification.error({
                message: 'Error',
                description: 'Delete collection failed',
              })
            }
          })
          .catch((error: unknown) => {
            console.error('Error deleting collection:', error)
            notification.error({
              message: 'Error',
              description: 'Delete collection failed',
            })
          })
      }
    },
    [onRefreshData],
  )

  const showDeleteConfirm = useCallback(
    (id: string) => {
      modal.confirm({
        title: t('patterns.delete_confirm_title'),
        icon: <ExclamationCircleFilled />,
        content: t('patterns.delete_confirm_content'),
        okText: t('patterns.yes'),
        okType: 'danger',
        cancelText: t('patterns.no'),
        onOk() {
          onDeleteCollection(id)
        },
      })
    },
    [t, onDeleteCollection],
  )

  const onEdit = useCallback((id: string) => {
    setModalData({ open: true, id: `${id}` })
  }, [])

  const onViewPattern = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.FREEPATTERNS}/${id}`)
    },
    [router],
  )

  return (
    <Spin spinning={loading} size="large">
      <div className={styles.collectionsTab}>
        {selectedCollection ? (
          <div className={styles.collectionDetailContainer}>
            <button
              type="button"
              className={styles.profileBackButton}
              onClick={handleBackToCollections}
            >
              {LEFT_ICON} {t('back')}
            </button>

            {collectionDetail ? (
              <div className={`${styles.collectionHeader} mb-6`}>
                <Title level={2}>{collectionDetail.name}</Title>
                <Paragraph>{collectionDetail.description}</Paragraph>
              </div>
            ) : null}

            <div>
              {patterns.data.length > 0 ? (
                <Row gutter={GRID_GUTTER}>
                  {patterns.data.map((pattern) => (
                    <Col xs={24} sm={12} md={8} lg={6} key={pattern.id}>
                      <FreePatternCard
                        pattern={pattern}
                        onReadDetail={() => onViewPattern(pattern.id || '')}
                        onUnbookmark={handlePatternRemoved}
                      />
                    </Col>
                  ))}
                </Row>
              ) : (
                <Empty description={t('collections.no_patterns')} />
              )}
            </div>
          </div>
        ) : (
          <Row gutter={GRID_GUTTER}>
            {collections.length > 0 ? (
              collections.map((collection) => (
                <Col xs={24} sm={12} lg={8} key={collection.id}>
                  <CollectionCard
                    isShowActions={isCreator}
                    collection={collection}
                    onViewDetail={() => onViewCollection(collection.id)}
                    onDelete={() => showDeleteConfirm(collection.id || '')}
                    onEdit={() => onEdit(collection.id || '')}
                  />
                </Col>
              ))
            ) : (
              <Col span={24} className="text-center">
                <Empty description={t('collections.no_collections')} />
              </Col>
            )}
          </Row>
        )}
        {isCreator && !selectedCollection ? (
          <FloatButton
            type="primary"
            tooltip={<div>{t('collections.add')}</div>}
            shape="circle"
            icon={PLUS_ICON}
            onClick={onAddCollection}
          />
        ) : null}
      </div>
      {modalData.open ? (
        <CollectionFormModal
          modalData={modalData}
          setModalData={setModalData}
          onRefreshData={onRefreshData}
          userId={userId}
        />
      ) : null}
    </Spin>
  )
}

export default Collections

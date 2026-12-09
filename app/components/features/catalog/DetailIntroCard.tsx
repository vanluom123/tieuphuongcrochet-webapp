'use client'

import { memo } from 'react'
import Link from 'next/link'

import { EyeOutlined, HeartOutlined, UserOutlined } from '@ant-design/icons'
import { Affix, Avatar, Button, Col, Divider, Flex, Row, Space, Tag } from 'antd'
import { useTranslations } from 'next-intl'

import FormattedCurrency from '@/app/components/ui/currency-text/CurrencyText'
import DownloadImage from '@/app/components/ui/preview-image/PreviewImage'
import ShareButton from '@/app/components/ui/share-button'
import { ROUTE_PATH, SOCIAL_LINKS, TRANSLATION_STATUS } from '@/app/lib/constants'
import { getStatusColor } from '@/app/lib/utils'

import DetailThumbnailSlider from './DetailThumbnailSlider'
import { useThumbnailSlider } from './useThumbnailSlider'

import type { Pattern, Product } from '@/app/lib/types'

import styles from './DetailIntroCard.module.scss'

interface IntroductionCardProps {
  data: Pattern | Product
  isShowThumbnail?: boolean
  isPreviewAvatar?: boolean
  viewCount?: number
  likeCount?: number
}

const isPatternData = (item: Pattern | Product): item is Pattern =>
  'status' in item || 'userId' in item || 'username' in item

const IntroductionCard = ({
  data,
  isShowThumbnail,
  isPreviewAvatar,
  viewCount,
  likeCount,
}: IntroductionCardProps) => {
  const { src, name, author, description, images, link, price, currency_code } = data
  const patternMeta = isPatternData(data) ? data : null
  const status = patternMeta?.status
  const userId = patternMeta?.userId
  const userAvatar = patternMeta?.userAvatar
  const username = patternMeta?.username

  const currentViewCount = viewCount !== undefined ? viewCount : data.viewCount
  const currentLikeCount = likeCount !== undefined ? likeCount : data.likeCount
  const t = useTranslations('IntroductionCard')

  const {
    sliderRef,
    imagesRef,
    activeThumbnail,
    thumbnailSize,
    showPrevNext,
    onSelectThumbnail,
    onClickPrev,
    onClickNext,
  } = useThumbnailSlider({ src, images, isShowThumbnail })

  return (
    <div className={styles.introductionCard}>
      {username && (
        <Affix offsetTop={0}>
          <Flex align="center" justify="space-between" className={styles.creatorBar}>
            <div className={styles.creator}>
              {userAvatar ? <Avatar size="default" src={userAvatar} /> : <UserOutlined />}
              <Link href={`${ROUTE_PATH.PROFILE}/${userId}`} className={styles.creatorLink}>
                {username}
              </Link>
            </div>
            <Flex align="center" gap={12}>
              {typeof currentViewCount === 'number' && (
                <Flex align="center" gap={4} className={styles.statItem}>
                  <EyeOutlined className={styles.statIconHeader} />
                  <span>{currentViewCount}</span>
                </Flex>
              )}
              {typeof currentLikeCount === 'number' && (
                <Flex align="center" gap={4} className={styles.statItem}>
                  <HeartOutlined className={styles.statIconHeader} />
                  <span>{currentLikeCount}</span>
                </Flex>
              )}
            </Flex>
          </Flex>
        </Affix>
      )}

      <Row gutter={[20, 20]}>
        <Col span={24} />

        <Col xs={24} md={12}>
          <DownloadImage width="100%" src={activeThumbnail.src} preview={isPreviewAvatar} />
          {images && images.length > 1 && isShowThumbnail && (
            <DetailThumbnailSlider
              images={images}
              activeIndex={activeThumbnail.index}
              thumbnailSize={thumbnailSize}
              showPrevNext={showPrevNext}
              sliderRef={sliderRef}
              imagesRef={imagesRef}
              onSelectThumbnail={onSelectThumbnail}
              onClickPrev={onClickPrev}
              onClickNext={onClickNext}
            />
          )}
        </Col>
        <Col xs={24} md={12}>
          <div className="text-box">
            <h1 className={`${styles.cardTitle} mt-0`}>{name}</h1>
            <Flex align="center" gap={12} wrap="wrap" className={styles.metaRow}>
              {status && status !== TRANSLATION_STATUS.NONE && (
                <div>
                  <Tag className="status-tag" color={getStatusColor(status || 'NONE')}>
                    {t(`status.${status}`)}
                  </Tag>
                </div>
              )}
              {typeof currentViewCount === 'number' && (
                <Flex align="center" gap={4} className={styles.statItem}>
                  <EyeOutlined className={styles.statIconMeta} />
                  <span>
                    {currentViewCount} {t('views')}
                  </span>
                </Flex>
              )}
              {typeof currentLikeCount === 'number' && (
                <Flex align="center" gap={4} className={styles.statItem}>
                  <HeartOutlined className={styles.statIconMeta} />
                  <span>{currentLikeCount}</span>
                </Flex>
              )}
            </Flex>

            {author && (
              <span className={`${styles.author} author`}>
                {t('author')}:&nbsp;<i>{author}</i>
              </span>
            )}
            {description && <p className="description">{description}</p>}
            {price && (
              <>
                <Divider />
                <Space direction="vertical" size="middle">
                  <FormattedCurrency price={price} currency_code={currency_code} />
                  <Link href={link || SOCIAL_LINKS.FACEBOOK} target="_blank">
                    <Button className="btn-border" type="primary">
                      {t('btn_order')}
                    </Button>
                  </Link>
                </Space>
              </>
            )}
          </div>
        </Col>
      </Row>
      <ShareButton />
    </div>
  )
}

export default memo(IntroductionCard)

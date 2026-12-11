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

const ROW_GUTTER: [number, number] = [20, 20]
const USER_ICON = <UserOutlined />
const HEADER_EYE_ICON = <EyeOutlined className={styles.statIconHeader} />
const HEADER_HEART_ICON = <HeartOutlined className={styles.statIconHeader} />
const META_EYE_ICON = <EyeOutlined className={styles.statIconMeta} />
const META_HEART_ICON = <HeartOutlined className={styles.statIconMeta} />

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

  const hasViewCount = typeof viewCount === 'number'
  const hasLikeCount = typeof likeCount === 'number'
  const hasTranslationStatus = Boolean(status && status !== TRANSLATION_STATUS.NONE)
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
      {username ? (
        <Affix offsetTop={0}>
          <Flex align="center" justify="space-between" className={styles.creatorBar}>
            <div className={styles.creator}>
              {userAvatar ? <Avatar size="default" src={userAvatar} /> : USER_ICON}
              <Link href={`${ROUTE_PATH.PROFILE}/${userId}`} className={styles.creatorLink}>
                {username}
              </Link>
            </div>
            <Flex align="center" gap={12}>
              {hasViewCount ? (
                <Flex align="center" gap={4} className={styles.statItem}>
                  {HEADER_EYE_ICON}
                  <span>{viewCount}</span>
                </Flex>
              ) : null}
              {hasLikeCount ? (
                <Flex align="center" gap={4} className={styles.statItem}>
                  {HEADER_HEART_ICON}
                  <span>{likeCount}</span>
                </Flex>
              ) : null}
            </Flex>
          </Flex>
        </Affix>
      ) : null}

      <Row gutter={ROW_GUTTER}>
        <Col span={24} />

        <Col xs={24} md={12}>
          <DownloadImage width="100%" src={activeThumbnail.src} preview={isPreviewAvatar} />
          {images && images.length > 1 && isShowThumbnail ? (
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
          ) : null}
        </Col>
        <Col xs={24} md={12}>
          <div className="text-box">
            <h1 className={`${styles.cardTitle} mt-0`}>{name}</h1>
            {hasTranslationStatus || hasViewCount || hasLikeCount ? (
              <Flex align="center" gap={12} wrap="wrap" className={styles.metaRow}>
                {hasTranslationStatus ? (
                  <div>
                    <Tag className="status-tag" color={getStatusColor(status || 'NONE')}>
                      {t(`status.${status}`)}
                    </Tag>
                  </div>
                ) : null}
                {hasViewCount ? (
                  <Flex align="center" gap={4} className={styles.statItem}>
                    {META_EYE_ICON}
                    <span>
                      {viewCount} {t('views')}
                    </span>
                  </Flex>
                ) : null}
                {hasLikeCount ? (
                  <Flex align="center" gap={4} className={styles.statItem}>
                    {META_HEART_ICON}
                    <span>{likeCount}</span>
                  </Flex>
                ) : null}
              </Flex>
            ) : null}

            {author ? (
              <span className={`${styles.author} author`}>
                {t('author')}:&nbsp;<i>{author}</i>
              </span>
            ) : null}
            {description ? <p className="description">{description}</p> : null}
            {price ? (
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
            ) : null}
          </div>
        </Col>
      </Row>
      <ShareButton />
    </div>
  )
}

export default memo(IntroductionCard)

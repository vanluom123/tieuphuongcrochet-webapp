'use client'

import React, { memo, useCallback } from 'react'
import Link from 'next/link'

import { UserOutlined } from '@ant-design/icons'
import { Button, Col, Divider, Flex, Image, Row } from 'antd'
import { useTranslations } from 'next-intl'

import FormattedCurrency from '@/app/components/ui/currency-text/CurrencyText'
import { IMAGE_FALLBACK, SOCIAL_LINKS } from '@/app/lib/constants'

import type { DataType } from '@/app/lib/types'

import styles from './CatalogListItem.module.scss'

const ROW_GUTTER = { sm: 8, md: 24, lg: 48 }
const USER_ICON = <UserOutlined />

interface ListViewItemProps {
  data: DataType
  onPreview?: () => void
  onShopping?: () => void
  onReadDetail?: () => void
}

const ListViewItem = ({ data, onPreview, onReadDetail, onShopping }: ListViewItemProps) => {
  const { price, name, src, author, link, description, currency_code, imagesPreview } = data
  const t = useTranslations('ListViewItem')

  const handleClick = useCallback(() => {
    onReadDetail?.()
    onPreview?.()
    onShopping?.()
  }, [onReadDetail, onPreview, onShopping])

  return (
    <Row gutter={ROW_GUTTER} className={styles.listCardItem}>
      <Col xs={24} sm={8} lg={7}>
        <Image.PreviewGroup items={imagesPreview}>
          <Image alt={name} src={src} fallback={IMAGE_FALLBACK} />
        </Image.PreviewGroup>
      </Col>

      <Col xs={24} sm={16} lg={17}>
        <div className={styles.itemInfor}>
          <div>
            <Button className={styles.title} type="link" onClick={handleClick}>
              {name}
            </Button>
            {author ? (
              <p className="author">
                {USER_ICON}
                &nbsp;{t('intro_author')}&nbsp;{author}
              </p>
            ) : null}
            <p>{description}</p>
          </div>

          {price ? (
            <>
              <Divider />
              <Flex align="center" justify="space-between">
                <FormattedCurrency price={price} currency_code={currency_code} />
                <div className={styles.action}>
                  <Link target="_blank" href={link || SOCIAL_LINKS.FACEBOOK}>
                    <Button type="primary">{t('btn_buy')}</Button>
                  </Link>
                </div>
              </Flex>
            </>
          ) : null}
        </div>
      </Col>
    </Row>
  )
}

export default memo(ListViewItem)

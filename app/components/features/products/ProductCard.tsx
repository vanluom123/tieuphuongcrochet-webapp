'use client'

import React, { memo, useCallback } from 'react'
import Link from 'next/link'

import { EditOutlined, ShoppingCartOutlined } from '@ant-design/icons'
import { Card, Skeleton, Tooltip } from 'antd'
import { useTranslations } from 'next-intl'

import CustomNextImage from '@/app/components/ui/aspect-image/AspectImage'
import FormattedCurrency from '@/app/components/ui/currency-text/CurrencyText'
import { ROUTE_PATH } from '@/app/lib/constants'

import type { Product } from '@/app/lib/types'

import styles from './ProductCard.module.scss'

const { Meta } = Card

const CARD_STYLES = {
  body: {
    overflow: 'hidden',
  },
} as const

const SHOPPING_ICON = <ShoppingCartOutlined className={styles.actionIcon} />
const EDIT_ICON = <EditOutlined className={styles.actionIcon} />

interface ProductCardProps {
  width?: string | number
  product: Product
  onPreview?: () => void
  onShopping?: () => void
  onReadDetail?: () => void
  parentLink?: string
  loading?: boolean
}

const ProductCard = ({
  width,
  product,
  onPreview,
  onReadDetail,
  onShopping,
  parentLink = `${ROUTE_PATH.SHOP}`,
  loading,
}: ProductCardProps) => {
  const t = useTranslations('Btn')
  const { currency_code, price, name, src, link, id } = product

  const handleCardAction = useCallback(() => {
    onReadDetail?.()
    onPreview?.()
    onShopping?.()
  }, [onReadDetail, onPreview, onShopping])

  const handleTitleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        handleCardAction()
      }
    },
    [handleCardAction],
  )

  return (
    <Card
      className={`${styles.cardProduct} card-item`}
      hoverable
      variant="borderless"
      style={{ width: width || '100%' }}
      styles={CARD_STYLES}
      cover={src && loading ? <Skeleton.Image active /> : <CustomNextImage src={src} alt={name} />}
      actions={[
        <Tooltip key="buy-tooltip" color="#fc8282" title="Buy">
          <a key="shopping" target="_blank" href={link || '#'} rel="noopener noreferrer">
            {SHOPPING_ICON}
          </a>
        </Tooltip>,
        <Tooltip key="view-detail-tooltip" color="#fc8282" title={t('btn_view_detail')}>
          <Link key="edit" href={`${parentLink}/${id}`}>
            {EDIT_ICON}
          </Link>
        </Tooltip>,
      ]}
      onClick={handleCardAction}
    >
      {name ? (
        <Meta
          title={
            <span
              role="button"
              tabIndex={0}
              className={`card-title ${styles.cardTitle}`}
              onClick={handleCardAction}
              onKeyDown={handleTitleKeyDown}
            >
              {name}
            </span>
          }
          description={<FormattedCurrency price={price} currency_code={currency_code || 'VND'} />}
        />
      ) : null}
    </Card>
  )
}

export default memo(ProductCard)

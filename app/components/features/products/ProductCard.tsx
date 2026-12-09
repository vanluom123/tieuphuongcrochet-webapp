'use client'

import React from 'react'
import Link from 'next/link'

import { EditOutlined, ShoppingCartOutlined } from '@ant-design/icons'
import { Card, Skeleton, Tooltip } from 'antd'
import { useTranslations } from 'next-intl'

import CustomNextImage from '@/app/components/ui/aspect-image/AspectImage'
import FormattedCurrency from '@/app/components/ui/currency-text/CurrencyText'
import { ROUTE_PATH } from '@/app/lib/constants'

import type { Product } from '@/app/lib/types'

import styles from './ProductCard.module.scss'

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
  const { Meta } = Card
  const { currency_code, price, name, src, link, id } = product

  const handleCardAction = () => {
    onReadDetail?.()
    onPreview?.()
    onShopping?.()
  }

  return (
    <Card
      className={`${styles.cardProduct} card-item`}
      hoverable
      variant="borderless"
      style={{ width: width || '100%' }}
      styles={{
        body: {
          overflow: 'hidden',
        },
      }}
      cover={src && loading ? <Skeleton.Image active /> : <CustomNextImage src={src} alt={name} />}
      actions={[
        <Tooltip key="buy-tooltip" color="#fc8282" title="Buy">
          <a key="shopping" target="_blank" href={link || '#'} rel="noopener noreferrer">
            <ShoppingCartOutlined className={styles.actionIcon} />
          </a>
        </Tooltip>,
        <Tooltip key="view-detail-tooltip" color="#fc8282" title={t('btn_view_detail')}>
          <Link key="edit" href={`${parentLink}/${id}`}>
            <EditOutlined className={styles.actionIcon} />
          </Link>
        </Tooltip>,
      ]}
      onClick={handleCardAction}
    >
      {name && (
        <Meta
          title={
            <span
              role="button"
              tabIndex={0}
              className={`card-title ${styles.cardTitle}`}
              onClick={handleCardAction}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleCardAction()
                }
              }}
            >
              {name}
            </span>
          }
          description={<FormattedCurrency price={price} currency_code={currency_code || 'VND'} />}
        />
      )}
    </Card>
  )
}

export default ProductCard

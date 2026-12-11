'use client'

import React, { memo, useCallback } from 'react'
import { useRouter } from 'next/navigation'

import { Col, Empty, Flex, Row } from 'antd'

import ProductCard from '@/app/components/features/products/ProductCard'
import HeaderPart from '@/app/components/layout/section-heading'
import ReadMoreBtn from '@/app/components/ui/read-more'
import { ROUTE_PATH } from '@/app/lib/constants'

import type { RowProps } from 'antd'
import type { Product } from '@/app/lib/types'

import styles from './Home.module.scss'

const GRID_GUTTER: RowProps['gutter'] = [
  { xs: 8, sm: 16, xl: 24 },
  { xs: 8, sm: 16, xl: 24 },
]
const EMPTY_NODE = <Empty styles={{ image: { height: 80 } }} image={Empty.PRESENTED_IMAGE_SIMPLE} />

const ProductsNode = ({ products }: { products: Product[] }) => {
  const router = useRouter()
  const onViewProduct = useCallback(
    (id: string | number) => {
      router.push(`${ROUTE_PATH.SHOP}/${id}`)
    },
    [router],
  )

  return (
    <div className="products">
      <HeaderPart titleId="Home.Product.title" descriptionId="Home.Product.description" />
      <Flex gap={48} vertical className="products-data">
        <Row gutter={GRID_GUTTER}>
          {products.map((product, index) => (
            <Col key={`product_${index}`} xs={12} sm={8} lg={6}>
              <ProductCard
                loading={false}
                product={product}
                onReadDetail={() => onViewProduct(product.id || '')}
              />
            </Col>
          ))}
        </Row>
      </Flex>
      {products?.length > 0 ? (
        <div className={styles.readMore}>
          <ReadMoreBtn path={ROUTE_PATH.SHOP} />
        </div>
      ) : (
        EMPTY_NODE
      )}
    </div>
  )
}

export default memo(ProductsNode)

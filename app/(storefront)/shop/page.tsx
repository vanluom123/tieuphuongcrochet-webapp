import { Suspense } from 'react'

import { getTranslations } from 'next-intl/server'
import { JsonLd } from 'react-schemaorg'

import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchCategories } from '@/app/lib/services/categoryService'
import { fetchProducts } from '@/app/lib/services/productService'
import { initialListParams } from '@/app/lib/types'

import Products from './Products'

import type { Metadata } from 'next'
import type { WebPage } from 'schema-dts'
import type { Category, DataType, FileUpload } from '@/app/lib/types'

const SHOP_LIST_NEXT_CONFIG: NextFetchRequestConfig = {
  revalidate: 3600,
  tags: ['products'],
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Shop')
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.SHOP}`,
    },
  }
}

const toClientProductItem = (item: DataType): DataType => {
  const serialized = { ...item }
  delete serialized.content
  delete serialized.images
  return serialized
}

async function ShopContent() {
  const [products, categories, t] = await Promise.all([
    fetchProducts(initialListParams, SHOP_LIST_NEXT_CONFIG),
    fetchCategories(),
    getTranslations(),
  ])

  const baseUrl = process.env.NEXT_PUBLIC_URL ?? ''
  const serializedData = products.data.map(toClientProductItem)

  return (
    <>
      <JsonLd<WebPage>
        item={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: t('Shop.title'),
          description: t('Shop.description'),
          url: `${baseUrl}${ROUTE_PATH.SHOP}`,
          breadcrumb: {
            '@type': 'BreadcrumbList',
            name: t('Shop.title'),
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: t('MenuNav.home'),
                item: baseUrl,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: t('MenuNav.shop'),
                item: `${baseUrl}${ROUTE_PATH.SHOP}`,
              },
            ],
          },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: products.data.map((product: DataType, index: number) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: {
                '@type': 'Product',
                name: product.name,
                image: product.images?.map((image: FileUpload) => image.fileContent),
                description: product.description,
                url: `${baseUrl}${ROUTE_PATH.SHOP}/${product.key}`,
                offers: {
                  '@type': 'Offer',
                  price: product.price,
                  priceCurrency: product.currency_code || 'VND',
                  availability: 'https://schema.org/PreOrder',
                },
              },
            })),
          },
        }}
      />
      <Products
        initialData={{
          data: serializedData,
          totalRecord: products.totalRecords,
          loading: false,
        }}
        categories={categories as Category[]}
      />
    </>
  )
}

export default function Shop() {
  return (
    <Suspense fallback={null}>
      <ShopContent />
    </Suspense>
  )
}

import { getTranslations } from 'next-intl/server'

import StructureData, {
  createBreadcrumbSchema,
  createProductSchema,
} from '@/app/components/ui/structured-data/StructuredData'
import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchProductDetail } from '@/app/lib/services/productService'

import ProductDetail from './ProductDetail'

import type { Metadata, ResolvingMetadata } from 'next'

const PRODUCT_DETAIL_REVALIDATE = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params
  const [product, parentMetadata] = await Promise.all([
    fetchProductDetail(slug, PRODUCT_DETAIL_REVALIDATE),
    parent,
  ])
  const previousImages = parentMetadata.openGraph?.images || []

  return {
    title: product.name,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [...(product.images?.map((image) => image.fileContent) || []), ...previousImages],
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.SHOP}/${slug}`,
      authors: [product.author || ''],
    },
  }
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  const [product, t] = await Promise.all([
    fetchProductDetail(slug, PRODUCT_DETAIL_REVALIDATE),
    getTranslations('MenuNav'),
  ])

  const baseUrl = process.env.NEXT_PUBLIC_URL ?? ''
  const productUrl = `${baseUrl}${ROUTE_PATH.SHOP}/${slug}`

  return (
    <>
      <StructureData
        data={createBreadcrumbSchema([
          {
            name: t('home'),
            url: baseUrl,
          },
          {
            name: t('shop'),
            url: `${baseUrl}${ROUTE_PATH.SHOP}`,
          },
          {
            name: product.name,
            url: productUrl,
          },
        ])}
      />
      <StructureData
        data={createProductSchema({
          name: product.name,
          price: product.price || '',
          inStock: false,
          images: [product.src || `${baseUrl}/opengraph-image.jpg`],
          description: product?.description,
          url: productUrl,
        })}
      />
      <ProductDetail product={product} />
    </>
  )
}

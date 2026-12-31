import { Suspense } from 'react'
import { connection } from 'next/server'

import { getTranslations } from 'next-intl/server'
import { JsonLd } from 'react-schemaorg'

import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchCategories } from '@/app/lib/services/categoryService'
import { fetchFreePatterns } from '@/app/lib/services/freePatternService'
import { initialListParams } from '@/app/lib/types'

import FreePatterns from './FreePatterns'

import type { Metadata } from 'next'
import type { WebPage } from 'schema-dts'
import type { Category, DataType, FileUpload } from '@/app/lib/types'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('FreePattern')
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.FREEPATTERNS}`,
      type: 'website',
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_URL}/opengraph-image.jpg`,
          width: 1200,
          height: 630,
          alt: t('title'),
        },
      ],
    },
    keywords: [
      'Chart móc len miễn phí',
      'Web chart miễn phí',
      t('title'),
      t('Keywords.free_patterns'),
      t('Keywords.sewing_patterns'),
      t('Keywords.craft_patterns'),
      'downloadable patterns',
      'free sewing templates',
      'DIY patterns',
      'free patterns',
      'free sewing patterns',
    ],
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.FREEPATTERNS}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

const toClientPatternItem = (item: DataType): DataType => {
  const serialized = { ...item }
  delete serialized.content
  delete serialized.files
  delete serialized.images
  return serialized
}

async function FreePatternsContent() {
  await connection()

  const [freePatterns, categories, t] = await Promise.all([
    fetchFreePatterns(initialListParams, { revalidate: 0 }),
    fetchCategories(),
    getTranslations(),
  ])

  const baseUrl = process.env.NEXT_PUBLIC_URL ?? ''
  const serializedData = freePatterns.data.map(toClientPatternItem)

  return (
    <>
      <JsonLd<WebPage>
        item={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: t('FreePattern.title'),
          description: t('FreePattern.description'),
          url: `${baseUrl}${ROUTE_PATH.FREEPATTERNS}`,
          breadcrumb: {
            '@type': 'BreadcrumbList',
            name: t('FreePattern.title'),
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
                name: t('MenuNav.freePattern'),
                item: `${baseUrl}${ROUTE_PATH.FREEPATTERNS}`,
              },
            ],
          },
          hasPart: freePatterns.data.map((pattern: DataType) => ({
            '@type': 'CreativeWork',
            name: pattern.name,
            image: pattern.images?.map((image: FileUpload) => image.fileContent),
            description: pattern.description,
            url: `${baseUrl}${ROUTE_PATH.FREEPATTERNS}/${pattern.key}`,
          })),
        }}
      />
      <FreePatterns
        initialData={{
          loading: false,
          data: serializedData,
          totalRecord: freePatterns.totalRecords,
        }}
        categories={categories as Category[]}
      />
    </>
  )
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <FreePatternsContent />
    </Suspense>
  )
}

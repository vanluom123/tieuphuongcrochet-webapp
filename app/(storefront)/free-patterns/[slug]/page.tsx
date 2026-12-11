import { getTranslations } from 'next-intl/server'

import StructureData, {
  createBreadcrumbSchema,
  createCreativeWorkSchema,
} from '@/app/components/ui/structured-data/StructuredData'
import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchFreePatternDetail } from '@/app/lib/services/freePatternService'

import PatternDetail from './PatternDetail'

import type { Metadata, ResolvingMetadata } from 'next'

const PATTERN_DETAIL_REVALIDATE = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params
  const [pattern, parentMetadata] = await Promise.all([
    fetchFreePatternDetail(slug, PATTERN_DETAIL_REVALIDATE),
    parent,
  ])
  const previousImages = parentMetadata.openGraph?.images || []

  return {
    title: pattern.name,
    openGraph: {
      title: pattern.name,
      description: pattern.description,
      images: [...(pattern.images?.map((image) => image.fileContent) || []), ...previousImages],
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.FREEPATTERNS}/${slug}`,
      authors: [pattern.author || ''],
    },
  }
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  const [pattern, t] = await Promise.all([
    fetchFreePatternDetail(slug, PATTERN_DETAIL_REVALIDATE),
    getTranslations('MenuNav'),
  ])

  const baseUrl = process.env.NEXT_PUBLIC_URL ?? ''
  const patternUrl = `${baseUrl}${ROUTE_PATH.FREEPATTERNS}/${slug}`

  return (
    <>
      <StructureData
        data={createBreadcrumbSchema([
          {
            name: t('home'),
            url: baseUrl,
          },
          {
            name: t('freePattern'),
            url: `${baseUrl}${ROUTE_PATH.FREEPATTERNS}`,
          },
          {
            name: pattern.name,
            url: patternUrl,
          },
        ])}
      />
      <StructureData
        data={createCreativeWorkSchema({
          title: pattern.name,
          description: pattern.description || '',
          url: patternUrl,
          author: pattern.author || pattern.username,
          image: pattern.images?.map((img) => img.fileContent),
        })}
      />
      <PatternDetail pattern={pattern} />
    </>
  )
}

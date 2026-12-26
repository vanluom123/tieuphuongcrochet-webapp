import { PARAMS_FOR_SITEMAP, ROUTE_PATH } from '@/app/lib/constants'
import { fetchPublicFreePatterns } from '@/app/lib/services/freePatternService'

import type { MetadataRoute } from 'next'
import type { DataType } from '@/app/lib/types'

const SITEMAP_NEXT_CONFIG: NextFetchRequestConfig = {
  revalidate: 300,
  tags: ['free-patterns-sitemap'],
}

export async function generateSitemaps(): Promise<{ id: number }[]> {
  const { totalRecords } = await fetchPublicFreePatterns(PARAMS_FOR_SITEMAP, SITEMAP_NEXT_CONFIG)
  const numberOfSitemaps = Math.ceil(totalRecords / PARAMS_FOR_SITEMAP.pageSize)
  return Array.from({ length: numberOfSitemaps }, (_, index) => ({ id: index }))
}

export default async function sitemap(props: {
  id: Promise<string>
}): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id)
  const freePatterns = await fetchPublicFreePatterns(
    { ...PARAMS_FOR_SITEMAP, pageNo: id },
    SITEMAP_NEXT_CONFIG,
  )
  const baseUrl = `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.FREEPATTERNS}`
  const lastModified = new Date()

  return freePatterns.data.map((pattern: DataType) => ({
    url: `${baseUrl}/${pattern.key}`,
    lastModified,
    changeFrequency: 'daily' as const,
    priority: 0.9,
    images: pattern.src ? [pattern.src] : undefined,
  }))
}

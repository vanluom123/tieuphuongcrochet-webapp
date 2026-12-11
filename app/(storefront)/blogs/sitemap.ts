import { PARAMS_FOR_SITEMAP, ROUTE_PATH } from '@/app/lib/constants'
import { fetchBlogs } from '@/app/lib/services/blogsService'

import type { MetadataRoute } from 'next'
import type { DataType } from '@/app/lib/types'

const SITEMAP_NEXT_CONFIG: NextFetchRequestConfig = {
  revalidate: 86400,
  tags: ['blogs-sitemap'],
}

export async function generateSitemaps(): Promise<{ id: number }[]> {
  const { totalRecords } = await fetchBlogs(PARAMS_FOR_SITEMAP, SITEMAP_NEXT_CONFIG)
  const numberOfSitemaps = Math.ceil(totalRecords / PARAMS_FOR_SITEMAP.pageSize)
  return Array.from({ length: numberOfSitemaps }, (_, index) => ({ id: index }))
}

export default async function sitemap(props: {
  id: Promise<string>
}): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id)
  const blogs = await fetchBlogs({ ...PARAMS_FOR_SITEMAP, pageNo: id }, SITEMAP_NEXT_CONFIG)
  const baseUrl = `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.BLOG}`
  const lastModified = new Date()

  return blogs.data.map((blog: DataType) => ({
    url: `${baseUrl}/${blog.key}`,
    lastModified,
    changeFrequency: 'daily' as const,
    priority: 0.9,
    images: blog.src ? [blog.src] : undefined,
  }))
}

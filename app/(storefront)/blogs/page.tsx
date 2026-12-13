import { Suspense } from 'react'

import { getTranslations } from 'next-intl/server'

import StructureData, {
  createArticleSchemaShort,
} from '@/app/components/ui/structured-data/StructuredData'
import { ROUTE_PATH } from '@/app/lib/constants'
import {
  fetchBlogCategories,
  mapBlogCategoriesToDataType,
} from '@/app/lib/services/blogCategoryService'
import { fetchBlogs } from '@/app/lib/services/blogsService'
import { initialListParams } from '@/app/lib/types'

import Blogs from './Blogs'

import type { Metadata } from 'next'
import type { DataType } from '@/app/lib/types'

const BLOG_CATEGORIES_NEXT_CONFIG: NextFetchRequestConfig = {
  revalidate: 0,
  tags: ['blog-categories'],
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Blog')
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.BLOG}`,
    },
  }
}

const toClientBlogItem = (item: DataType): DataType => {
  const serialized = { ...item }
  delete serialized.content
  delete serialized.files
  return serialized
}

async function BlogsContent() {
  const [initialData, categories] = await Promise.all([
    fetchBlogs(initialListParams, { revalidate: 0 }),
    fetchBlogCategories(BLOG_CATEGORIES_NEXT_CONFIG),
  ])

  const blogCategories = mapBlogCategoriesToDataType(categories)
  const baseUrl = process.env.NEXT_PUBLIC_URL ?? ''

  const schemaList = initialData.data.map((item) =>
    createArticleSchemaShort({
      title: item.name,
      description: item.description || '',
      image: item.src,
      url: `${baseUrl}${ROUTE_PATH.BLOG}/${item.key}`,
    }),
  )

  const serializedData = initialData.data.map(toClientBlogItem)

  return (
    <>
      <StructureData data={schemaList} />
      <Blogs
        initialData={{
          loading: false,
          data: serializedData,
          totalRecord: initialData.totalRecords,
        }}
        blogCategories={blogCategories}
      />
    </>
  )
}

export default function Blog() {
  return (
    <Suspense fallback={null}>
      <BlogsContent />
    </Suspense>
  )
}

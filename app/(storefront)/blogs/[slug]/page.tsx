import { getTranslations } from 'next-intl/server'

import StructureData, {
  createArticleSchema,
  createBreadcrumbSchema,
} from '@/app/components/ui/structured-data/StructuredData'
import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchPostDetail } from '@/app/lib/services/blogsService'

import PostDetail from './PostDetail'

import type { Metadata, ResolvingMetadata } from 'next'

const BLOG_DETAIL_REVALIDATE = 86400

interface PageProps {
  params: Promise<{ slug: string }>
}

const getBlogDetailNextConfig = (slug: string): NextFetchRequestConfig => ({
  revalidate: BLOG_DETAIL_REVALIDATE,
  tags: [`blog-${slug}`],
})

export async function generateMetadata(
  { params }: PageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params
  const [blog, parentMetadata] = await Promise.all([
    fetchPostDetail(slug, getBlogDetailNextConfig(slug)),
    parent,
  ])
  const previousImages = parentMetadata.openGraph?.images || []

  return {
    title: blog.title,
    openGraph: {
      title: blog.title,
      images: [blog.src || '', ...previousImages],
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.BLOG}/${slug}`,
    },
  }
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  const [post, t] = await Promise.all([
    fetchPostDetail(slug, getBlogDetailNextConfig(slug)),
    getTranslations('MenuNav'),
  ])

  const baseUrl = process.env.NEXT_PUBLIC_URL ?? ''
  const postUrl = `${baseUrl}${ROUTE_PATH.BLOG}/${slug}`

  return (
    <>
      <StructureData
        data={createBreadcrumbSchema([
          {
            name: t('home'),
            url: baseUrl,
          },
          {
            name: t('blog'),
            url: `${baseUrl}${ROUTE_PATH.BLOG}`,
          },
          {
            name: post.title,
            url: postUrl,
          },
        ])}
      />
      <StructureData
        data={createArticleSchema({
          title: post.title,
          url: postUrl,
          image: post.src,
          datePublished: post.createdDate,
          articleBody: post.content,
        })}
      />
      <PostDetail post={post} />
    </>
  )
}

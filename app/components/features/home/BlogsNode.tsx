'use client'

import React from 'react'
import { useRouter } from 'next/navigation'

import { Col, Empty, Row } from 'antd'

import BlogCard from '@/app/components/features/blogs/BlogCard'
import HeaderPart from '@/app/components/layout/section-heading'
import ReadMoreBtn from '@/app/components/ui/read-more'
import { ROUTE_PATH } from '@/app/lib/constants'

import type { Post } from '@/app/lib/types'

import styles from './Home.module.scss'

const BlogsNode = ({ posts }: { posts: Post[] }) => {
  const router = useRouter()

  const onViewBlog = (id: string | number) => {
    router.push(`${ROUTE_PATH.BLOG}/${id}`)
  }

  return (
    <div className={styles.blogs}>
      <HeaderPart titleId="Home.Blog.title" descriptionId="Home.Blog.description" />
      <Row gutter={[{ xs: 12, md: 16, xl: 32 }, 24]}>
        {posts.map((item, index) => (
          <Col key={`blog_${index}`} xs={24} md={12} lg={8}>
            <BlogCard item={item} onReadDetail={() => onViewBlog(item.id || '')} />
          </Col>
        ))}
      </Row>
      {posts?.length > 0 ? (
        <div className={styles.readMore}>
          <ReadMoreBtn path={ROUTE_PATH.BLOG} />
        </div>
      ) : (
        <Empty styles={{ image: { height: 80 } }} image={Empty.PRESENTED_IMAGE_SIMPLE} />
      )}
    </div>
  )
}

export default BlogsNode

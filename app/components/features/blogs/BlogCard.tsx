'use client'

import React, { memo } from 'react'
import Link from 'next/link'

import { Card } from 'antd'

import CustomNextImage from '@/app/components/ui/aspect-image/AspectImage'
import ReadMoreBtn from '@/app/components/ui/read-more'
import { ROUTE_PATH } from '@/app/lib/constants'

import type { Post } from '@/app/lib/types'

import styles from './BlogCard.module.scss'

const { Meta } = Card

const MONTH_FORMATTER = new Intl.DateTimeFormat('en', { month: 'short' })
const DAY_FORMATTER = new Intl.DateTimeFormat('en', { day: '2-digit' })

interface BlogCardProps {
  item: Post
  onReadDetail?: () => void
}

const BlogCard = ({ item, onReadDetail }: BlogCardProps) => {
  const { createdDate, title, src, id } = item
  const detailPath = `${ROUTE_PATH.BLOG}/${id}`

  const date = new Date(createdDate)
  const month = MONTH_FORMATTER.format(date)
  const day = DAY_FORMATTER.format(date)

  return (
    <Card
      className={`${styles.cardArticle} card-item`}
      variant="borderless"
      hoverable
      cover={
        <div className={styles.articleImage}>
          <CustomNextImage src={src} alt={title} />
          <div className={styles.articleDate}>
            <time>
              {month}
              <span>{day}</span>
            </time>
          </div>
        </div>
      }
      onClick={onReadDetail}
    >
      <Meta
        title={
          <Link href={detailPath} className="card-title" onClick={onReadDetail}>
            {title}
          </Link>
        }
      />
      <ReadMoreBtn path={detailPath} />
    </Card>
  )
}

export default memo(BlogCard)

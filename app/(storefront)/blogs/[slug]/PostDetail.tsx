'use client'

import { Col, Flex, Row } from 'antd'
import { useLocale } from 'use-intl'

import CommentSection from '@/app/components/features/comments/CommentSection'
import CustomNextImage from '@/app/components/ui/aspect-image/AspectImage'
import ViewDetailWrapper from '@/app/components/ui/detail-shell'
import ShareButton from '@/app/components/ui/share-button'
import { LANGUAGES } from '@/app/lib/constants'
import { getDateFormatted } from '@/app/lib/utils'

import type { Post } from '@/app/lib/types'

const ROW_GUTTER: [number, number] = [30, 30]
const COMMENT_COL_STYLE = { marginTop: '20px' } as const
const DIVIDER_ROW = (
  <Flex style={{ width: '100%' }} justify="center">
    <hr />
  </Flex>
)

export default function PostDetail({ post }: { post: Post }) {
  const locale = useLocale()
  const { id, title, content, createdDate, src } = post

  return (
    <ViewDetailWrapper>
      <Row gutter={ROW_GUTTER}>
        <Col xs={24} sm={12} className="text-box">
          <h1>{title}</h1>
          {createdDate ? (
            <Flex justify="flex-end">
              {getDateFormatted(createdDate, locale === LANGUAGES.VN ? 'vi' : 'en')}
            </Flex>
          ) : null}
        </Col>
        <Col xs={24} sm={12}>
          <CustomNextImage src={src} alt={title} />
        </Col>
        {DIVIDER_ROW}
        <Col>
          <div className="editor-view text-box" dangerouslySetInnerHTML={{ __html: content }} />
        </Col>
        <Col xs={24} style={COMMENT_COL_STYLE}>
          <CommentSection id={id?.toString() || ''} type="blog" />
        </Col>
      </Row>
      <ShareButton />
    </ViewDetailWrapper>
  )
}

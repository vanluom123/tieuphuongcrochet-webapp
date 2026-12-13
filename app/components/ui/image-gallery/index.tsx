'use client'

import { Col, Empty, Flex, Image, Row, Watermark } from 'antd'

import CrochetSymbolsGuide from '@/app/components/features/crochet-symbols-guide'
import PdfViewer from '@/app/components/ui/pdf-viewer'
import DownloadImage from '@/app/components/ui/preview-image/PreviewImage'
import { IMAGE_FALLBACK } from '@/app/lib/constants'
import { checkPdfFile } from '@/app/lib/utils'

import type { FileUpload } from '@/app/lib/types'

interface ViewImagesProps {
  images?: FileUpload[]
  name: string
  content?: string
  contentId?: string
  isPattern?: boolean
  contentTitle?: string
}

const WATERMARK_CONTENT = ['小方', 'Tiểu Phương Crochet']
const ROW_GUTTER: [number, number] = [30, 30]
const FULL_WIDTH_STYLE = { width: '100%' } as const
const EMPTY_NODE = <Empty styles={{ image: { height: 80 } }} image={Empty.PRESENTED_IMAGE_SIMPLE} />

const ViewImagesList = ({
  images,
  name,
  content = '',
  isPattern,
  contentTitle,
}: ViewImagesProps) => {
  const hasImages = Boolean(images && images.length > 0)

  const renderImages = (items: FileUpload[]) => (
    <Image.PreviewGroup fallback={IMAGE_FALLBACK}>
      <Flex className="image-detail" justify="center" wrap="wrap" gap={24}>
        <Row style={FULL_WIDTH_STYLE} gutter={ROW_GUTTER} className="justify-center">
          {items.length > 1 ? (
            items.map((image, index) => (
              <Col md={12} key={`${name}_${index}`}>
                <DownloadImage src={image.fileContent} />
              </Col>
            ))
          ) : (
            <Col md={22} key={name}>
              {checkPdfFile(items[0]?.fileName || '') ? (
                <PdfViewer pdfFile={items[0]?.fileContent} />
              ) : (
                <DownloadImage key={`${name}_only`} src={items[0]?.fileContent} />
              )}
            </Col>
          )}
        </Row>
      </Flex>
    </Image.PreviewGroup>
  )

  return (
    <div>
      {isPattern ? <CrochetSymbolsGuide /> : null}

      <Watermark content={WATERMARK_CONTENT}>
        <div className={`${name}-detail-content`}>
          <p className="align-center mt-0 text-lg">{contentTitle}</p>
          {!content && !images ? EMPTY_NODE : null}

          {hasImages && images ? renderImages(images) : null}
          {content ? (
            <div
              className="editor-view disable-select text-box"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : null}
        </div>
      </Watermark>
    </div>
  )
}

export default ViewImagesList

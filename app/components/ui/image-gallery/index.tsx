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

const ViewImagesList = ({
  images,
  name,
  content = '',
  isPattern,
  contentTitle,
}: ViewImagesProps) => {
  const renderImages = (items: FileUpload[]) => (
    <Image.PreviewGroup fallback={IMAGE_FALLBACK}>
      <Flex className="image-detail" justify="center" wrap="wrap" gap={24}>
        <Row style={{ width: '100%' }} gutter={[30, 30]} className="justify-center">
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
      {isPattern && <CrochetSymbolsGuide />}

      <Watermark content={['小方', 'Tiểu Phương Crochet']}>
        <div className={`${name}-detail-content`}>
          <p className="align-center mt-0 text-lg">{contentTitle}</p>
          {!content && !images && (
            <Empty styles={{ image: { height: 80 } }} image={Empty.PRESENTED_IMAGE_SIMPLE} />
          )}

          {images && images.length > 0 && renderImages(images)}
          {content && (
            <div
              className="editor-view disable-select text-box"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          )}
        </div>
      </Watermark>
    </div>
  )
}

export default ViewImagesList

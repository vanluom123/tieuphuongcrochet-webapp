'use client'

import React, { memo } from 'react'

import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { Button, Flex } from 'antd'

import DownloadImage from '@/app/components/ui/preview-image/PreviewImage'

import type { FileUpload } from '@/app/lib/types'

import styles from './DetailIntroCard.module.scss'

const LEFT_ICON = <LeftOutlined />
const RIGHT_ICON = <RightOutlined />

interface DetailThumbnailSliderProps {
  images: FileUpload[]
  activeIndex: number
  thumbnailSize: number | undefined
  showPrevNext: boolean
  sliderRef: React.RefObject<HTMLDivElement | null>
  imagesRef: React.RefObject<HTMLDivElement | null>
  onSelectThumbnail: (index: number, url: string) => void
  onClickPrev: () => void
  onClickNext: () => void
}

const DetailThumbnailSlider = ({
  images,
  activeIndex,
  thumbnailSize,
  showPrevNext,
  sliderRef,
  imagesRef,
  onSelectThumbnail,
  onClickPrev,
  onClickNext,
}: DetailThumbnailSliderProps) => {
  const containerClassName = showPrevNext
    ? `${styles.thumbnailPhotos} ${styles.showPrevNext}`
    : styles.thumbnailPhotos

  const itemStyle =
    thumbnailSize !== undefined ? { width: thumbnailSize, height: thumbnailSize } : undefined

  return (
    <div className={containerClassName}>
      <div ref={sliderRef} className={styles.imagesOuter}>
        <Flex ref={imagesRef} className={styles.images}>
          {images.map((image, index) => (
            <DownloadImage
              onClick={() => onSelectThumbnail(index, image.url || image.fileContent)}
              className={
                activeIndex === index
                  ? `${styles.activeThumbnail} ${styles.thumbnailItem}`
                  : styles.thumbnailItem
              }
              style={itemStyle}
              key={`intro_img_${index}`}
              src={image?.fileContent}
              preview={false}
            />
          ))}
        </Flex>
      </div>
      <div>
        <Button onClick={onClickPrev} shape="circle" className={styles.prev} icon={LEFT_ICON} />
        <Button onClick={onClickNext} shape="circle" className={styles.next} icon={RIGHT_ICON} />
      </div>
    </div>
  )
}

export default memo(DetailThumbnailSlider)

'use client'

import React from 'react'

import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { Button, Flex } from 'antd'

import DownloadImage from '@/app/components/ui/preview-image/PreviewImage'

import type { FileUpload } from '@/app/lib/types'

import styles from './DetailIntroCard.module.scss'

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
              style={
                thumbnailSize !== undefined
                  ? { width: thumbnailSize, height: thumbnailSize }
                  : undefined
              }
              key={`intro_img_${index}`}
              src={image?.fileContent}
              preview={false}
            />
          ))}
        </Flex>
      </div>
      <div>
        <Button
          onClick={onClickPrev}
          shape="circle"
          className={styles.prev}
          icon={<LeftOutlined />}
        />
        <Button
          onClick={onClickNext}
          shape="circle"
          className={styles.next}
          icon={<RightOutlined />}
        />
      </div>
    </div>
  )
}

export default DetailThumbnailSlider

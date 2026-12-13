'use client'

import { memo } from 'react'
import Image from 'next/image'

import { IMAGE_FALLBACK } from '@/app/lib/constants'

import type { SyntheticEvent } from 'react'

export interface CustomNextImageProps {
  src?: string
  alt?: string
  className?: string
  onClick?: () => void
  aspectRatio?: string
  objectFit?: 'cover' | 'scale-down' | 'contain' | 'none'
}

const handleImageError = (event: SyntheticEvent<HTMLImageElement>): void => {
  const image = event.currentTarget
  if (image.dataset.fallbackApplied === 'true') {
    return
  }
  image.dataset.fallbackApplied = 'true'
  image.src = IMAGE_FALLBACK
}

const CustomNextImage = ({
  src,
  alt,
  className,
  onClick,
  aspectRatio = '100%',
  objectFit = 'cover',
}: CustomNextImageProps) => {
  return (
    <div
      className="next-image-custom"
      style={{ position: 'relative', width: '100%', paddingTop: aspectRatio }}
    >
      <Image
        fill
        sizes="100%"
        style={{ objectFit }}
        loading="lazy"
        src={src || IMAGE_FALLBACK}
        onError={handleImageError}
        alt={alt || 'image fallback'}
        className={className}
        onClick={onClick}
      />
    </div>
  )
}

export default memo(CustomNextImage)

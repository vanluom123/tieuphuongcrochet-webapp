'use client'

import { memo, useCallback, useMemo } from 'react'

import {
  DownloadOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  SwapOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from '@ant-design/icons'
import { Image, Space } from 'antd'

import { IMAGE_FALLBACK } from '@/app/lib/constants'

import type { ImageProps } from 'antd'

interface DownloadImageProps extends ImageProps {
  src?: string
  width?: number | string
  alt?: string
}

interface PreviewToolbarInfo {
  transform: {
    scale: number
  }
  actions: {
    onFlipY: () => void
    onFlipX: () => void
    onRotateLeft: () => void
    onRotateRight: () => void
    onZoomOut: () => void
    onZoomIn: () => void
  }
}

const DownloadImage = ({ src, width, alt, preview, ...restProps }: DownloadImageProps) => {
  const handleDownload = useCallback(async (): Promise<void> => {
    if (!src) {
      return
    }

    try {
      const response = await fetch(src)
      const blob = await response.blob()
      const url = URL.createObjectURL(new Blob([blob]))
      const link = document.createElement('a')
      link.href = url
      link.download = 'image.png'
      document.body.appendChild(link)
      link.click()
      URL.revokeObjectURL(url)
      link.remove()
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error)
      console.error('Download failed:', message)
    }
  }, [src])

  const renderToolbar = useCallback(
    (
      _: unknown,
      {
        transform: { scale },
        actions: { onFlipY, onFlipX, onRotateLeft, onRotateRight, onZoomOut, onZoomIn },
      }: PreviewToolbarInfo,
    ) => (
      <Space size={12} className="toolbar-wrapper">
        {src ? <DownloadOutlined onClick={() => void handleDownload()} /> : null}
        <SwapOutlined rotate={90} onClick={onFlipY} />
        <SwapOutlined onClick={onFlipX} />
        <RotateLeftOutlined onClick={onRotateLeft} />
        <RotateRightOutlined onClick={onRotateRight} />
        <ZoomOutOutlined disabled={scale === 1} onClick={onZoomOut} />
        <ZoomInOutlined disabled={scale === 50} onClick={onZoomIn} />
      </Space>
    ),
    [src, handleDownload],
  )

  const previewConfig = useMemo<ImageProps['preview']>(() => {
    if (preview === false) {
      return false
    }
    if (typeof preview === 'object') {
      return { toolbarRender: renderToolbar, ...preview }
    }
    return { toolbarRender: renderToolbar }
  }, [preview, renderToolbar])

  return (
    <Image
      width={width}
      src={src}
      fallback={IMAGE_FALLBACK}
      preview={previewConfig}
      alt={alt || 'image'}
      {...restProps}
    />
  )
}

export default memo(DownloadImage)

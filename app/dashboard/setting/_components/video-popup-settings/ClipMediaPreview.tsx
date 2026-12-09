'use client'

import { useEffect, useState } from 'react'

import { resolveVideoEmbedUrl } from '@/app/components/features/video-popup/videoPopup.utils'

import styles from './VideoPopupListSettings.module.scss'

export interface ClipMediaPreviewProps {
  file?: File
  videoUrl?: string
}

export default function ClipMediaPreview({ file, videoUrl }: ClipMediaPreviewProps) {
  const [objectPreview, setObjectPreview] = useState<{ file: File; url: string } | null>(null)

  useEffect(() => {
    if (!file) return

    const url = URL.createObjectURL(file)
    const frameId = requestAnimationFrame(() => {
      setObjectPreview({ file, url })
    })

    return () => {
      cancelAnimationFrame(frameId)
      URL.revokeObjectURL(url)
    }
  }, [file])

  const objectUrl = file && objectPreview?.file === file ? objectPreview.url : ''
  const embedUrl = !file && videoUrl ? resolveVideoEmbedUrl(videoUrl) : null

  if (embedUrl) {
    return (
      <iframe
        className={styles.previewIframe}
        src={embedUrl}
        title="Video preview"
        allow="fullscreen; picture-in-picture"
        allowFullScreen
      />
    )
  }

  const src = objectUrl || videoUrl
  if (!src) return null

  return <video className={styles.preview} src={src} controls preload="metadata" />
}

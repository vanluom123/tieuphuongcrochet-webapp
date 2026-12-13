'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import type React from 'react'
import type { FileUpload } from '@/app/lib/types'

const IMAGE_MARGIN = 10
const IMAGE_AMOUNT = 4
const PASSIVE_LISTENER_OPTIONS: AddEventListenerOptions = { passive: true }

interface UseThumbnailSliderOptions {
  src?: string
  images?: FileUpload[]
  isShowThumbnail?: boolean
}

export interface UseThumbnailSliderResult {
  sliderRef: React.RefObject<HTMLDivElement | null>
  imagesRef: React.RefObject<HTMLDivElement | null>
  activeThumbnail: { index: number; src?: string }
  thumbnailSize: number | undefined
  showPrevNext: boolean
  onSelectThumbnail: (index: number, url: string) => void
  onClickPrev: () => void
  onClickNext: () => void
}

export const useThumbnailSlider = ({
  src,
  images,
  isShowThumbnail,
}: UseThumbnailSliderOptions): UseThumbnailSliderResult => {
  const sliderRef = useRef<HTMLDivElement | null>(null)
  const imagesRef = useRef<HTMLDivElement | null>(null)

  const [selectedThumbnail, setSelectedThumbnail] = useState<{
    key?: string
    index: number
    src: string
  } | null>(null)
  const [thumbnailSize, setThumbnailSize] = useState<number | undefined>(undefined)

  const defaultIndex = useMemo(() => {
    if (!src || !images?.length) return 0
    const idx = images.findIndex((img) => img.fileContent === src)
    return idx !== -1 ? idx : 0
  }, [src, images])

  const activeThumbnail =
    selectedThumbnail && selectedThumbnail.key === src
      ? { index: selectedThumbnail.index, src: selectedThumbnail.src }
      : { index: defaultIndex, src }

  const onSelectThumbnail = useCallback(
    (index: number, url: string) => {
      setSelectedThumbnail({ key: src, index, src: url })
    },
    [src],
  )

  const hasMultipleImages = Boolean(images && images.length > 1)

  useEffect(() => {
    if (!isShowThumbnail || !hasMultipleImages) return

    const slider = sliderRef.current
    const imagesEl = imagesRef.current
    if (!slider || !imagesEl) return

    let isDown = false
    let startX = 0
    let startScrollLeft = 0

    const handleMouseDown = (e: MouseEvent) => {
      isDown = true
      slider.classList.add('active')
      startX = e.pageX - slider.offsetLeft
      startScrollLeft = slider.scrollLeft
    }

    const handleMouseLeave = () => {
      isDown = false
      slider.classList.remove('active')
    }

    const handleMouseUp = () => {
      isDown = false
      slider.classList.remove('active')
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDown) return
      e.preventDefault()
      const x = e.pageX - slider.offsetLeft
      const walk = (x - startX) * 3
      slider.scrollLeft = startScrollLeft - walk
    }

    slider.addEventListener('mousedown', handleMouseDown, PASSIVE_LISTENER_OPTIONS)
    slider.addEventListener('mouseleave', handleMouseLeave, PASSIVE_LISTENER_OPTIONS)
    slider.addEventListener('mouseup', handleMouseUp, PASSIVE_LISTENER_OPTIONS)
    slider.addEventListener('mousemove', handleMouseMove)

    const updateSize = () => {
      const containerWidth = imagesEl.offsetWidth
      if (containerWidth > 0) {
        setThumbnailSize(containerWidth / IMAGE_AMOUNT - IMAGE_MARGIN)
      }
    }

    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(imagesEl)

    return () => {
      slider.removeEventListener('mousedown', handleMouseDown)
      slider.removeEventListener('mouseleave', handleMouseLeave)
      slider.removeEventListener('mouseup', handleMouseUp)
      slider.removeEventListener('mousemove', handleMouseMove)
      resizeObserver.disconnect()
    }
  }, [isShowThumbnail, hasMultipleImages])

  const getStepWidth = useCallback((): number => {
    const itemWidth = thumbnailSize ?? 0
    return (itemWidth + IMAGE_MARGIN) * IMAGE_AMOUNT
  }, [thumbnailSize])

  const onClickPrev = useCallback(() => {
    const container = sliderRef.current
    if (!container) return
    container.scrollLeft = Math.max(0, container.scrollLeft - getStepWidth())
  }, [getStepWidth])

  const onClickNext = useCallback(() => {
    const container = sliderRef.current
    if (!container) return
    container.scrollLeft = Math.min(container.scrollWidth, container.scrollLeft + getStepWidth())
  }, [getStepWidth])

  const showPrevNext = Boolean(images && images.length > IMAGE_AMOUNT)

  return {
    sliderRef,
    imagesRef,
    activeThumbnail,
    thumbnailSize,
    showPrevNext,
    onSelectThumbnail,
    onClickPrev,
    onClickNext,
  }
}

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { Document, Page, pdfjs } from 'react-pdf'

import styles from './PdfViewer.module.scss'

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

export interface PdfViewerProps {
  pdfFile: File | string
}

const PdfViewerClient = ({ pdfFile }: PdfViewerProps) => {
  const [numPages, setNumPages] = useState<number>(0)
  const [containerWidth, setContainerWidth] = useState<number>(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = containerRef.current
    if (!element) {
      return
    }

    const updateWidth = () => {
      setContainerWidth(Math.floor(element.clientWidth))
    }

    updateWidth()

    if (typeof ResizeObserver === 'undefined') {
      return
    }

    const observer = new ResizeObserver(updateWidth)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const handleDocumentLoadSuccess = useCallback(
    ({ numPages: loadedPages }: { numPages: number }): void => {
      setNumPages(loadedPages)
    },
    [],
  )

  return (
    <div className={styles.viewPdfWrap}>
      <div ref={containerRef}>
        <Document file={pdfFile} onLoadSuccess={handleDocumentLoadSuccess}>
          {Array.from({ length: numPages }, (_, index) => (
            <Page
              key={`pdf-page-${index + 1}`}
              pageNumber={index + 1}
              width={containerWidth > 0 ? containerWidth : undefined}
              renderTextLayer={false}
              renderAnnotationLayer={false}
            />
          ))}
        </Document>
      </div>
    </div>
  )
}

export default PdfViewerClient

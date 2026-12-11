'use client'

import dynamic from 'next/dynamic'

import type { PdfViewerProps } from './PdfViewerClient'

const PdfViewerClient = dynamic(() => import('./PdfViewerClient'), {
  ssr: false,
})

const PdfViewer = (props: PdfViewerProps) => <PdfViewerClient {...props} />

export default PdfViewer

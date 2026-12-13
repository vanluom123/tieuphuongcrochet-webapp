import type React from 'react'

import type { FileUpload } from './api'

export interface BreadCrumbItem {
  path: string
  title: string
}

export interface DataType {
  key: string | number
  name: string
  nameEn?: string
  price?: number
  author?: string
  files?: FileUpload[]
  src?: string
  description?: string
  email?: string
  children?: unknown[]
  icon?: React.ReactNode
  images?: FileUpload[]
  currency_code?: string
  link?: string
  title?: string
  content?: string
  createdDate?: string
  imagesPreview?: { src: string; alt: string }[]
  in_collection?: boolean
  likeCount?: number
  is_liked?: boolean
}

export interface DataTableState {
  loading?: boolean
  data: DataType[]
  totalRecord?: number
}

export interface TabsItem {
  label: string
  key: string | number
  icon?: React.ReactNode
  children?: TabsItem[]
  nameEn?: string
  name?: string
}

export type TDirection = 'horizontal' | 'vertical'

export interface Menu {
  key: string
  name: string
  path: string
}

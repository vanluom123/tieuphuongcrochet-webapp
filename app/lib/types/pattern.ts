import type { FileUpload } from './api'
import type { Category } from './category'

export type TTranslationStatus = 'PENDING' | 'SUCCESS' | 'NONE' | 'ALL'

export interface TranslationStatus {
  label: string
  value: TTranslationStatus
}

export interface Pattern {
  id?: string | number
  name: string
  price?: number
  description?: string
  files?: FileUpload[]
  author?: string
  src: string
  images?: FileUpload[]
  category?: Category
  imagesPreview?: { src: string; alt: string }[]
  link?: string
  currency_code?: string
  content?: string
  status?: TTranslationStatus
  home?: boolean
  fileContent?: string
  username?: string
  userAvatar?: string
  userId?: string
  category_id?: string
  in_collection?: boolean
  likeCount?: number
  is_liked?: boolean
  viewCount?: number
}

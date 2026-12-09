import type { FileUpload } from './api'
import type { Post } from './blog'
import type { Category } from './category'
import type { Pattern } from './pattern'
import type { Banner } from './setting'

export interface Product {
  id?: string | number
  name: string
  price?: number
  description?: string
  images?: FileUpload[]
  src?: string
  author?: string
  currency_code?: string
  category?: Category
  imagesPreview?: { src: string; alt: string }[]
  link?: string
  content?: string
  fileContent?: string
  category_id?: string
  viewCount?: number
  likeCount?: number
}

export interface HomeData {
  products: Product[]
  patterns?: Pattern[]
  freePatterns: Pattern[]
  banners: Banner[]
  blogs: Post[]
}

import type { FileUpload } from './api'

export interface BlogCategory {
  id: string
  name: string
  nameEn?: string
}

export interface Post {
  id?: string | number
  title: string
  content: string
  createdDate: string
  files?: FileUpload[]
  src?: string
  is_home?: boolean
  fileContent?: string
  blogCategoryId?: string
  blogCategory?: { id: string }
}

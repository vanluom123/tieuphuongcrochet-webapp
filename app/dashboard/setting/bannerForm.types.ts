import type { Banner, FileUpload } from '@/app/lib/types'

export interface EdittingBanner {
  isEditting: boolean
  index: number
  image: FileUpload[]
  banner: Banner
}

export const initialEdittingBanner: EdittingBanner = {
  isEditting: false,
  index: -1,
  image: [],
  banner: {} as Banner,
}

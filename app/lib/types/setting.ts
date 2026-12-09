import type { DataType } from './common'

export type TBannerType =
  | 'Shop'
  | 'About'
  | 'Pattern'
  | 'Product'
  | 'Free pattern'
  | 'Contact'
  | 'Home'
  | 'Blog'
  | 'Advertisement'
  | ''

export interface IBannerType {
  id?: string | number
  name: TBannerType
  createdDate?: string
}

export interface Banner {
  fileContent: string
  fileName: string
  title?: string
  content?: string
  url?: string
  bannerTypeId: string
  active?: boolean
  id?: string
  bannerType?: IBannerType
  textColor?: string
}

export interface SettingState {
  loading: {
    banner: boolean
    bannerType: boolean
  }
  bannerTypes: DataType[]
  banners: Banner[]
}

export interface Setting {
  key: string
  value: string
}

export interface VideoPopupClip {
  videoUrl: string
  videoFileName?: string
  label?: string
  ctaUrl?: string
}

export interface VideoPopup {
  id?: string
  title: string
  active: boolean
  clips: VideoPopupClip[]
}

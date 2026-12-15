import type { FileUpload } from '@/app/lib/types/api'
import type { TTranslationStatus } from '@/app/lib/types/pattern'

export type FreePatternDraftScope = 'dashboard' | 'profile'

export type DraftStoredFile =
  | {
      readonly kind: 'local'
      readonly uid: string
      readonly name: string
      readonly mimeType: string
      readonly lastModified: number
      readonly blob: Blob
    }
  | {
      readonly kind: 'remote'
      readonly uid: string
      readonly name: string
      readonly fileName?: string
      readonly fileContent: string
    }

export interface FreePatternDraftFields {
  readonly name?: string
  readonly author?: string
  readonly category_id?: string
  readonly is_home?: boolean
  readonly status?: TTranslationStatus
  readonly link?: string
  readonly description?: string
  readonly content?: string
}

export interface FreePatternDraftFormValues extends FreePatternDraftFields {
  images?: FileUpload[]
  files?: FileUpload[]
}

export interface DraftFormController {
  getFieldsValue: () => unknown
  setFieldsValue: (values: FreePatternDraftFormValues) => void
  resetFields: () => void
}

export interface FreePatternDraftRecord {
  readonly key: string
  readonly version: number
  readonly scope: FreePatternDraftScope
  readonly updatedAt: number
  readonly fields: FreePatternDraftFields
  readonly images: readonly DraftStoredFile[]
  readonly files: readonly DraftStoredFile[]
}

export type DraftSaveStatus =
  | { readonly status: 'idle' }
  | { readonly status: 'restored'; readonly savedAt: number }
  | { readonly status: 'saving' }
  | { readonly status: 'saved'; readonly savedAt: number }
  | { readonly status: 'error' }

import type { UploadFile } from 'antd'
import type { FileUpload } from '@/app/lib/types/api'
import type { TTranslationStatus } from '@/app/lib/types/pattern'

import type {
  DraftStoredFile,
  FreePatternDraftFields,
  FreePatternDraftRecord,
  FreePatternDraftScope,
} from './freePatternDraft.types'

export const FREE_PATTERN_DRAFT_SCHEMA_VERSION = 1
export const FREE_PATTERN_DRAFT_KEY_PREFIX = 'free-pattern-create:v1'
export const FREE_PATTERN_DRAFT_TTL_MS = 30 * 24 * 60 * 60 * 1000

const NON_TEXT_HTML_ELEMENT_RE =
  /<(img|table|figure|oembed|iframe|video|hr|ul|ol|blockquote|pre)\b/i
const HTML_TAG_RE = /<[^>]*>/g
const NBSP_ENTITY_RE = /&nbsp;/gi
const VALID_STATUSES = new Set<TTranslationStatus>(['NONE', 'PENDING', 'SUCCESS', 'ALL'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isValidStatus(value: unknown): value is TTranslationStatus {
  return typeof value === 'string' && VALID_STATUSES.has(value as TTranslationStatus)
}

function isValidStoredFile(value: unknown): value is DraftStoredFile {
  if (!isRecord(value)) return false
  if (typeof value.uid !== 'string' || value.uid.trim().length === 0) return false
  if (typeof value.name !== 'string') return false

  if (value.kind === 'remote') {
    return (
      typeof value.fileContent === 'string' &&
      value.fileContent.trim().length > 0 &&
      (value.fileName === undefined || typeof value.fileName === 'string')
    )
  }

  if (value.kind === 'local') {
    return (
      typeof value.mimeType === 'string' &&
      typeof value.lastModified === 'number' &&
      Number.isFinite(value.lastModified) &&
      typeof Blob !== 'undefined' &&
      value.blob instanceof Blob
    )
  }

  return false
}

export function buildFreePatternDraftKey(scope: FreePatternDraftScope, userId?: string): string {
  const normalizedUserId = userId?.trim() || 'anonymous'
  return `${FREE_PATTERN_DRAFT_KEY_PREFIX}:${scope}:${normalizedUserId}`
}

export function hasMeaningfulHtmlContent(html?: string): boolean {
  if (!html || !html.trim()) return false
  if (NON_TEXT_HTML_ELEMENT_RE.test(html)) return true
  const plainText = html.replace(NBSP_ENTITY_RE, ' ').replace(HTML_TAG_RE, '').trim()
  return plainText.length > 0
}

export function sanitizeDraftFields(raw: unknown): FreePatternDraftFields {
  if (!isRecord(raw)) return {}

  const categoryIdRaw = raw.category_id
  const categoryId =
    typeof categoryIdRaw === 'string' && categoryIdRaw.trim().length > 0
      ? categoryIdRaw
      : typeof categoryIdRaw === 'number' && Number.isFinite(categoryIdRaw)
        ? String(categoryIdRaw)
        : undefined

  return {
    ...(typeof raw.name === 'string' ? { name: raw.name } : {}),
    ...(typeof raw.author === 'string' ? { author: raw.author } : {}),
    ...(categoryId !== undefined ? { category_id: categoryId } : {}),
    ...(typeof raw.is_home === 'boolean' ? { is_home: raw.is_home } : {}),
    ...(isValidStatus(raw.status) ? { status: raw.status } : {}),
    ...(typeof raw.link === 'string' ? { link: raw.link } : {}),
    ...(typeof raw.description === 'string' ? { description: raw.description } : {}),
    ...(typeof raw.content === 'string' ? { content: raw.content } : {}),
  }
}

export function isFreePatternDraftEmpty(
  fields: FreePatternDraftFields,
  images: readonly FileUpload[],
  files: readonly FileUpload[],
): boolean {
  if (images.length > 0 || files.length > 0) return false
  if (fields.name?.trim()) return false
  if (fields.author?.trim()) return false
  if (fields.category_id?.trim()) return false
  if (fields.is_home === true) return false
  if (fields.status && fields.status !== 'NONE') return false
  if (fields.link?.trim()) return false
  if (fields.description?.trim()) return false
  if (hasMeaningfulHtmlContent(fields.content)) return false
  return true
}

export function serializeDraftFiles(files: readonly FileUpload[]): DraftStoredFile[] {
  const result: DraftStoredFile[] = []

  for (const item of files) {
    const uid = String(item.uid || item.name || result.length)
    const name = item.name || 'file'

    if (typeof item.fileContent === 'string' && item.fileContent.trim().length > 0) {
      result.push({
        kind: 'remote',
        uid,
        name,
        ...(item.fileName ? { fileName: item.fileName } : {}),
        fileContent: item.fileContent,
      })
      continue
    }

    const origin = item.originFileObj
    if (typeof Blob !== 'undefined' && origin instanceof Blob) {
      const mimeType = origin.type || 'application/octet-stream'
      const lastModified =
        'lastModified' in origin && typeof origin.lastModified === 'number'
          ? origin.lastModified
          : Date.now()
      const blob = origin.slice(0, origin.size, mimeType)

      result.push({
        kind: 'local',
        uid,
        name,
        mimeType,
        lastModified,
        blob,
      })
    }
  }

  return result
}

export function deserializeDraftFiles(
  stored: readonly DraftStoredFile[],
  createObjectUrl: (blob: Blob) => string = (blob) => URL.createObjectURL(blob),
): { files: FileUpload[]; objectUrls: string[] } {
  const files: FileUpload[] = []
  const objectUrls: string[] = []

  for (const item of stored) {
    if (item.kind === 'remote') {
      files.push({
        uid: item.uid,
        name: item.name,
        ...(item.fileName ? { fileName: item.fileName } : {}),
        url: item.fileContent,
        fileContent: item.fileContent,
      })
      continue
    }

    const restoredFile = new File([item.blob], item.name, {
      type: item.mimeType,
      lastModified: item.lastModified,
    })
    const objectUrl = createObjectUrl(restoredFile)
    objectUrls.push(objectUrl)
    files.push({
      uid: item.uid,
      name: item.name,
      url: objectUrl,
      originFileObj: restoredFile as UploadFile['originFileObj'],
      fileContent: '',
    })
  }

  return { files, objectUrls }
}

export function revokeObjectUrls(urls: readonly string[]): void {
  if (typeof URL === 'undefined' || typeof URL.revokeObjectURL !== 'function') return
  for (const url of urls) {
    try {
      URL.revokeObjectURL(url)
    } catch {
      // Ignore already-revoked or invalid object URLs.
    }
  }
}

export function isValidDraftRecord(
  value: unknown,
  now = Date.now(),
): value is FreePatternDraftRecord {
  if (!isRecord(value)) return false
  if (value.version !== FREE_PATTERN_DRAFT_SCHEMA_VERSION) return false
  if (value.scope !== 'dashboard' && value.scope !== 'profile') return false
  if (typeof value.key !== 'string' || value.key.trim().length === 0) return false
  if (
    typeof value.updatedAt !== 'number' ||
    !Number.isFinite(value.updatedAt) ||
    value.updatedAt <= 0 ||
    value.updatedAt > now ||
    now - value.updatedAt > FREE_PATTERN_DRAFT_TTL_MS
  ) {
    return false
  }
  if (!isRecord(value.fields)) return false
  if (!Array.isArray(value.images) || !value.images.every(isValidStoredFile)) return false
  if (!Array.isArray(value.files) || !value.files.every(isValidStoredFile)) return false
  return true
}

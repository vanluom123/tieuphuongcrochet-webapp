import type { FileUpload, Pattern } from '@/app/lib/types'

export type FormValues = Omit<Pattern, 'category'> & { is_home?: boolean }
type Fields = Pick<
  FormValues,
  'name' | 'author' | 'category_id' | 'status' | 'is_home' | 'description' | 'link' | 'content'
>
interface Attachment {
  uid: string
  file: File
}
interface Media {
  images: Attachment[]
  files: Attachment[]
}
interface RecordData {
  fields: Fields
  revision: string
  createdAt: number
  updatedAt: number
}
export type Draft = RecordData & Media
export class DraftConflict extends Error {}

export function snapshot(values: FormValues): Fields {
  const { name = '', author, category_id, status, is_home, description, link, content } = values
  return { name, author, category_id, status, is_home, description, link, content }
}

export function hasContent(values: FormValues): boolean {
  return Boolean(
    values.images?.length ||
    values.files?.length ||
    values.is_home ||
    (values.status && values.status !== 'NONE') ||
    values.category_id != null ||
    [values.name, values.author, values.description, values.link, values.content].some((value) =>
      value?.trim(),
    ),
  )
}

export function restoreFiles(items: Attachment[]): FileUpload[] {
  return items.map(({ uid, file }) => ({
    uid,
    name: file.name,
    fileContent: '',
    url: URL.createObjectURL(file),
    originFileObj: toUploadFile(file, uid),
  }))
}

function toUploadFile(file: File, uid: string): NonNullable<FileUpload['originFileObj']> {
  // Chromium exposes a read-only legacy getter. Only polyfill it where absent.
  const upload = Object.assign(file, { uid })
  if (!('lastModifiedDate' in upload)) {
    return Object.assign(upload, { lastModifiedDate: new Date(file.lastModified) })
  }
  if (!(upload.lastModifiedDate instanceof Date)) throw new Error('Invalid file date')
  return upload as NonNullable<FileUpload['originFileObj']>
}

function attachments(files: FileUpload[] = []): Attachment[] {
  return files.map(({ uid, originFileObj }) => {
    if (!(originFileObj instanceof File)) throw new Error('Missing local file')
    return { uid, file: originFileObj }
  })
}

function validRecord(value: unknown): value is RecordData {
  if (
    !value ||
    typeof value !== 'object' ||
    !('fields' in value) ||
    !value.fields ||
    typeof value.fields !== 'object'
  )
    return false
  return (
    'revision' in value &&
    typeof value.revision === 'string' &&
    'createdAt' in value &&
    typeof value.createdAt === 'number' &&
    'updatedAt' in value &&
    typeof value.updatedAt === 'number' &&
    'name' in value.fields &&
    typeof value.fields.name === 'string' &&
    Object.entries(value.fields).every(([key, item]) => {
      if (item === undefined) return true
      if (key === 'is_home') return typeof item === 'boolean'
      if (key === 'category_id') return typeof item === 'string' || typeof item === 'number'
      if (key === 'status') return item === 'NONE' || item === 'PENDING' || item === 'SUCCESS'
      return (
        ['name', 'author', 'description', 'link', 'content'].includes(key) &&
        typeof item === 'string'
      )
    })
  )
}

function validFiles(value: unknown): value is Attachment[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item: unknown) =>
        item &&
        typeof item === 'object' &&
        'uid' in item &&
        typeof item.uid === 'string' &&
        'file' in item &&
        item.file instanceof File,
    )
  )
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('free-pattern-drafts', 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('drafts')
      request.result.createObjectStore('media')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// Resolve only after commit. A read/write transaction serializes revision checks across tabs.
async function transaction<T>(
  mode: IDBTransactionMode,
  run: (
    drafts: IDBObjectStore,
    media: IDBObjectStore,
    done: (result: T) => void,
    fail: (error: unknown) => void,
  ) => void,
): Promise<T> {
  const db = await openDatabase()
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(['drafts', 'media'], mode)
      let result: T
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(tx.error)
      run(
        tx.objectStore('drafts'),
        tx.objectStore('media'),
        (value) => {
          result = value
        },
        (error) => {
          reject(error)
          tx.abort()
        },
      )
    })
  } finally {
    db.close()
  }
}

export function readDraft(key: string): Promise<Draft | undefined> {
  return transaction('readonly', (drafts, media, done, fail) => {
    const request = drafts.get(key)
    request.onsuccess = () => {
      const record: unknown = request.result
      if (record === undefined) return done(undefined)
      if (!validRecord(record)) return fail(new Error('Invalid draft'))
      const files = media.get(key)
      files.onsuccess = () => {
        const data: unknown = files.result
        if (
          !data ||
          typeof data !== 'object' ||
          !('images' in data) ||
          !('files' in data) ||
          !validFiles(data.images) ||
          !validFiles(data.files)
        )
          return fail(new Error('Invalid attachments'))
        done({ ...record, images: data.images, files: data.files })
      }
    }
  })
}

export function writeDraft(
  key: string,
  revision: string | undefined,
  values?: FormValues,
  mediaChanged = false,
): Promise<RecordData | undefined> {
  return transaction('readwrite', (drafts, media, done, fail) => {
    const request = drafts.get(key)
    request.onsuccess = () => {
      const current: unknown = request.result
      if (current !== undefined && !validRecord(current)) return fail(new Error('Invalid draft'))
      if (current?.revision !== revision) return fail(new DraftConflict())
      try {
        if (!values) {
          drafts.delete(key)
          media.delete(key)
          return done(undefined)
        }
        const now = Date.now()
        const record = {
          fields: snapshot(values),
          revision: crypto.getRandomValues(new Uint32Array(4)).join('-'),
          createdAt: current?.createdAt ?? now,
          updatedAt: now,
        }
        if (!current || mediaChanged) {
          media.put({ images: attachments(values.images), files: attachments(values.files) }, key)
        }
        drafts.put(record, key)
        done(record)
      } catch (error: unknown) {
        fail(error)
      }
    }
  })
}

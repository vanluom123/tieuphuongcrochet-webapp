import { isValidDraftRecord } from './freePatternDraft.utils'

import type { FreePatternDraftRecord } from './freePatternDraft.types'

const DB_NAME = 'tieuphuongcrochet-drafts'
const STORE_NAME = 'free-pattern-drafts'
const DB_VERSION = 1

let dbPromise: Promise<IDBDatabase> | null = null

function resetDbCache(): void {
  dbPromise = null
}

function openDraftDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB is unavailable'))
  }

  if (dbPromise) {
    return dbPromise
  }

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' })
        }
      }

      request.onsuccess = () => {
        const db = request.result
        db.onversionchange = () => {
          db.close()
          resetDbCache()
        }
        db.onclose = () => {
          resetDbCache()
        }
        resolve(db)
      }

      request.onerror = () => {
        resetDbCache()
        reject(request.error ?? new Error('Failed to open draft IndexedDB'))
      }

      request.onblocked = () => {
        resetDbCache()
        reject(new Error('IndexedDB open blocked'))
      }
    } catch (error: unknown) {
      resetDbCache()
      reject(error instanceof Error ? error : new Error('Failed to open draft IndexedDB'))
    }
  })

  return dbPromise
}

export async function readFreePatternDraftRecord(
  key: string,
): Promise<FreePatternDraftRecord | null> {
  if (typeof indexedDB === 'undefined') return null

  try {
    const db = await openDraftDatabase()
    const raw = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const req = store.get(key)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error ?? new Error('Failed to read draft'))
    })

    if (raw === undefined || raw === null) {
      return null
    }

    if (!isValidDraftRecord(raw)) {
      void deleteFreePatternDraftRecord(key)
      return null
    }

    return raw
  } catch {
    return null
  }
}

export async function writeFreePatternDraftRecord(record: FreePatternDraftRecord): Promise<void> {
  const db = await openDraftDatabase()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.put(record)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save draft'))
    tx.onabort = () => reject(tx.error ?? new Error('Draft write transaction aborted'))
  })
}

export async function deleteFreePatternDraftRecord(key: string): Promise<void> {
  if (typeof indexedDB === 'undefined') return

  try {
    const db = await openDraftDatabase()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      store.delete(key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete draft'))
      tx.onabort = () => reject(tx.error ?? new Error('Draft delete transaction aborted'))
    })
  } catch {
    // Storage can be unavailable or blocked; clearing must not crash form actions.
  }
}

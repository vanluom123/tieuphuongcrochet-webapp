'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { registerBeforeAuthSignOut } from '@/app/lib/api/authHttpClient'
import { TRANSLATION_STATUS } from '@/app/lib/constants/validation'

import {
  deleteFreePatternDraftRecord,
  readFreePatternDraftRecord,
  writeFreePatternDraftRecord,
} from './freePatternDraftStorage'
import {
  FREE_PATTERN_DRAFT_SCHEMA_VERSION,
  buildFreePatternDraftKey,
  deserializeDraftFiles,
  isFreePatternDraftEmpty,
  revokeObjectUrls,
  sanitizeDraftFields,
  serializeDraftFiles,
} from './freePatternDraft.utils'

import type { FileUpload } from '@/app/lib/types/api'

import type {
  DraftFormController,
  DraftSaveStatus,
  FreePatternDraftRecord,
  FreePatternDraftScope,
} from './freePatternDraft.types'

const DRAFT_SAVE_DEBOUNCE_MS = 450

const lifecycleFlushHandlers = new Set<() => void>()
let areLifecycleListenersAttached = false

function handleDocumentVisibilityChange(): void {
  if (document.visibilityState !== 'hidden') return
  for (const handler of lifecycleFlushHandlers) {
    handler()
  }
}

function handleWindowPageHide(): void {
  for (const handler of lifecycleFlushHandlers) {
    handler()
  }
}

function registerLifecycleFlush(handler: () => void): () => void {
  lifecycleFlushHandlers.add(handler)
  if (
    typeof window !== 'undefined' &&
    typeof document !== 'undefined' &&
    !areLifecycleListenersAttached
  ) {
    document.addEventListener('visibilitychange', handleDocumentVisibilityChange)
    window.addEventListener('pagehide', handleWindowPageHide)
    areLifecycleListenersAttached = true
  }

  return () => {
    lifecycleFlushHandlers.delete(handler)
    if (
      lifecycleFlushHandlers.size === 0 &&
      areLifecycleListenersAttached &&
      typeof window !== 'undefined' &&
      typeof document !== 'undefined'
    ) {
      document.removeEventListener('visibilitychange', handleDocumentVisibilityChange)
      window.removeEventListener('pagehide', handleWindowPageHide)
      areLifecycleListenersAttached = false
    }
  }
}

export interface UseFreePatternDraftOptions {
  scope: FreePatternDraftScope
  userId?: string
  enabled: boolean
  form: DraftFormController
  onRestoreFiles: (payload: { images: FileUpload[]; files: FileUpload[]; content: string }) => void
  onResetFiles: () => void
}

export interface UseFreePatternDraftResult {
  draftStatus: DraftSaveStatus
  editorRevision: number
  notifyFieldsChanged: () => void
  notifyFilesChanged: (kind: 'images' | 'files', nextFiles: FileUpload[]) => void
  notifyEditorChanged: (content: string) => void
  flushDraft: () => Promise<void>
  clearDraft: () => Promise<void>
  discardDraft: () => Promise<void>
}

export function useFreePatternDraft({
  scope,
  userId,
  enabled,
  form,
  onRestoreFiles,
  onResetFiles,
}: UseFreePatternDraftOptions): UseFreePatternDraftResult {
  const draftKey = buildFreePatternDraftKey(scope, userId)
  const [draftStatus, setDraftStatus] = useState<DraftSaveStatus>({ status: 'idle' })
  const [editorRevision, setEditorRevision] = useState(0)

  const isMountedRef = useRef(true)
  const isHydratedRef = useRef(false)
  const isDirtyRef = useRef(false)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const inFlightWriteRef = useRef<Promise<void> | null>(null)
  const imagesRef = useRef<FileUpload[]>([])
  const filesRef = useRef<FileUpload[]>([])
  const editorContentRef = useRef('')
  const objectUrlsRef = useRef<string[]>([])

  const onRestoreFilesRef = useRef(onRestoreFiles)
  const onResetFilesRef = useRef(onResetFiles)

  useEffect(() => {
    onRestoreFilesRef.current = onRestoreFiles
    onResetFilesRef.current = onResetFiles
  }, [onRestoreFiles, onResetFiles])

  const cancelScheduledSave = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
  }, [])

  const captureRecordOrEmpty = useCallback((): FreePatternDraftRecord | null => {
    const rawValues = form.getFieldsValue()
    const rawObj = typeof rawValues === 'object' && rawValues !== null ? rawValues : {}
    const fields = sanitizeDraftFields({
      ...rawObj,
      content: editorContentRef.current,
    })
    const currentImages = imagesRef.current
    const currentFiles = filesRef.current

    if (isFreePatternDraftEmpty(fields, currentImages, currentFiles)) {
      return null
    }

    return {
      key: draftKey,
      version: FREE_PATTERN_DRAFT_SCHEMA_VERSION,
      scope,
      updatedAt: Date.now(),
      fields,
      images: serializeDraftFiles(currentImages),
      files: serializeDraftFiles(currentFiles),
    }
  }, [draftKey, form, scope])

  const persistNow = useCallback(async (): Promise<void> => {
    if (!enabled || !isHydratedRef.current) return

    cancelScheduledSave()
    isDirtyRef.current = false
    const snapshot = captureRecordOrEmpty()

    const writeTask = (async () => {
      if (inFlightWriteRef.current) {
        await inFlightWriteRef.current.catch(() => undefined)
      }

      if (!snapshot) {
        await deleteFreePatternDraftRecord(draftKey)
        if (isMountedRef.current) {
          setDraftStatus((prev) => (prev.status === 'idle' ? prev : { status: 'idle' }))
        }
        return
      }

      try {
        await writeFreePatternDraftRecord(snapshot)
        if (isMountedRef.current) {
          setDraftStatus({ status: 'saved', savedAt: snapshot.updatedAt })
        }
      } catch {
        if (isMountedRef.current) {
          setDraftStatus({ status: 'error' })
        }
      }
    })()

    inFlightWriteRef.current = writeTask
    try {
      await writeTask
    } finally {
      if (inFlightWriteRef.current === writeTask) {
        inFlightWriteRef.current = null
      }
    }
  }, [cancelScheduledSave, captureRecordOrEmpty, draftKey, enabled])

  const flushDraft = useCallback(async (): Promise<void> => {
    if (!enabled || !isHydratedRef.current) return

    if (isDirtyRef.current || debounceTimerRef.current !== null) {
      await persistNow()
      return
    }

    if (inFlightWriteRef.current) {
      await inFlightWriteRef.current.catch(() => undefined)
    }
  }, [enabled, persistNow])

  const scheduleSave = useCallback(() => {
    if (!enabled || !isHydratedRef.current) return

    isDirtyRef.current = true
    cancelScheduledSave()
    setDraftStatus((prev) => (prev.status === 'saving' ? prev : { status: 'saving' }))

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null
      void persistNow()
    }, DRAFT_SAVE_DEBOUNCE_MS)
  }, [cancelScheduledSave, enabled, persistNow])

  const notifyFieldsChanged = useCallback(() => {
    scheduleSave()
  }, [scheduleSave])

  const notifyFilesChanged = useCallback(
    (kind: 'images' | 'files', nextFiles: FileUpload[]) => {
      if (kind === 'images') {
        imagesRef.current = nextFiles
      } else {
        filesRef.current = nextFiles
      }
      scheduleSave()
    },
    [scheduleSave],
  )

  const notifyEditorChanged = useCallback(
    (content: string) => {
      if (content === editorContentRef.current) return
      editorContentRef.current = content
      scheduleSave()
    },
    [scheduleSave],
  )

  const clearDraft = useCallback(async (): Promise<void> => {
    cancelScheduledSave()
    isDirtyRef.current = false

    if (inFlightWriteRef.current) {
      await inFlightWriteRef.current.catch(() => undefined)
    }

    revokeObjectUrls(objectUrlsRef.current)
    objectUrlsRef.current = []
    imagesRef.current = []
    filesRef.current = []
    editorContentRef.current = ''

    await deleteFreePatternDraftRecord(draftKey)
    if (isMountedRef.current) {
      setDraftStatus({ status: 'idle' })
    }
  }, [cancelScheduledSave, draftKey])

  const discardDraft = useCallback(async (): Promise<void> => {
    await clearDraft()
    form.resetFields()
    onResetFilesRef.current()
    if (isMountedRef.current) {
      setEditorRevision((prev) => prev + 1)
    }
  }, [clearDraft, form])

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (!enabled) {
      isHydratedRef.current = false
      cancelScheduledSave()
      return
    }

    let cancelled = false
    isHydratedRef.current = false

    readFreePatternDraftRecord(draftKey).then((record) => {
      if (cancelled) return

      if (!record) {
        isHydratedRef.current = true
        setDraftStatus({ status: 'idle' })
        return
      }

      const restoredImages = deserializeDraftFiles(record.images)
      const restoredFiles = deserializeDraftFiles(record.files)

      revokeObjectUrls(objectUrlsRef.current)
      objectUrlsRef.current = [...restoredImages.objectUrls, ...restoredFiles.objectUrls]
      imagesRef.current = restoredImages.files
      filesRef.current = restoredFiles.files
      editorContentRef.current = record.fields.content ?? ''

      form.setFieldsValue({
        ...record.fields,
        status: record.fields.status ?? TRANSLATION_STATUS.NONE,
        images: restoredImages.files,
        files: restoredFiles.files,
      })

      onRestoreFilesRef.current({
        images: restoredImages.files,
        files: restoredFiles.files,
        content: record.fields.content ?? '',
      })

      setEditorRevision((prev) => prev + 1)
      setDraftStatus({ status: 'restored', savedAt: record.updatedAt })
      isHydratedRef.current = true
    })

    const unregisterSignOut = registerBeforeAuthSignOut(() => flushDraft())
    const unregisterLifecycle = registerLifecycleFlush(() => {
      void flushDraft()
    })

    return () => {
      cancelled = true
      unregisterSignOut()
      unregisterLifecycle()
      if (isDirtyRef.current || debounceTimerRef.current !== null) {
        void flushDraft()
      }
      cancelScheduledSave()
      revokeObjectUrls(objectUrlsRef.current)
      objectUrlsRef.current = []
    }
  }, [cancelScheduledSave, draftKey, enabled, flushDraft, form])

  return {
    draftStatus,
    editorRevision,
    notifyFieldsChanged,
    notifyFilesChanged,
    notifyEditorChanged,
    flushDraft,
    clearDraft,
    discardDraft,
  }
}

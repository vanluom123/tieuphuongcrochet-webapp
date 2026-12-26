'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import {
  DraftConflict,
  hasContent,
  readDraft,
  restoreFiles,
  writeDraft,
} from './freePatternDraftStorage'

import type { FormInstance } from 'antd'
import type { Draft, FormValues } from './freePatternDraftStorage'

type Status =
  | 'loading'
  | 'idle'
  | 'dirty'
  | 'saving'
  | 'saved'
  | 'restored'
  | 'error'
  | 'conflict'
  | 'unavailable'
export interface DraftControls {
  status: Status
  pending?: Draft
  savedAt: number
  change: (media?: boolean) => void
  restore: () => void
  flush: () => Promise<boolean>
  clear: (finish: boolean) => Promise<boolean>
}

// The form is keyed by account, so a pending write never switches owners.
export function useFreePatternDraft(
  key: string | undefined,
  form: FormInstance<FormValues>,
  apply: (values: FormValues) => void,
): DraftControls {
  const [status, setStatus] = useState<Status>(key ? 'loading' : 'idle')
  const [pending, setPending] = useState<Draft>()
  const [savedAt, setSavedAt] = useState(0)
  const session = useRef<{
    active: boolean
    sequence: number
    dirty: boolean
    media: boolean
    revision?: string
    timer: number
    deadline: number
    queue: Promise<boolean>
    urls: Set<string>
  }>({
    active: false,
    sequence: 0,
    dirty: false,
    media: false,
    timer: 0,
    deadline: 0,
    queue: Promise.resolve(true),
    urls: new Set<string>(),
  })

  const flush = useCallback((): Promise<boolean> => {
    const s = session.current
    if (!key || !s.active) return Promise.resolve(false)
    if (!s.dirty) return s.queue
    cancelTimers(s)
    const values = form.getFieldsValue(true)
    const sequence = ++s.sequence
    const media = s.media
    s.dirty = false
    s.media = false
    setStatus('saving')
    s.queue = s.queue.then(async (previousSaved) => {
      if (!s.active) return false
      try {
        const record = await writeDraft(
          key,
          s.revision,
          hasContent(values) ? values : undefined,
          media || !previousSaved,
        )
        s.revision = record?.revision
        if (sequence !== s.sequence) return true
        setSavedAt(record?.updatedAt ?? 0)
        if (!s.dirty) setStatus(record ? 'saved' : 'idle')
        return true
      } catch (error: unknown) {
        if (error instanceof DraftConflict) {
          s.active = false
          cancelTimers(s)
          setStatus('conflict')
        } else if (sequence === s.sequence) {
          s.dirty = true
          s.media ||= media
          setStatus('error')
        }
        return false
      }
    })
    return s.queue
  }, [form, key])

  useEffect(() => {
    if (!key) return
    const s = session.current
    let disposed = false
    readDraft(key)
      .then((draft) => {
        if (disposed) return
        s.revision = draft?.revision
        s.active = !draft
        setPending(draft)
        setStatus('idle')
      })
      .catch(() => {
        if (!disposed) setStatus('unavailable')
      })
    const save = () => {
      if (s.dirty) void flush()
    }
    const hide = () => {
      if (document.hidden) save()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', save)
    return () => {
      disposed = true
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', save)
      cancelTimers(s)
      s.urls.forEach((url) => URL.revokeObjectURL(url))
      s.urls.clear()
    }
  }, [key, flush])

  const change = useCallback(
    (media = false) => {
      const s = session.current
      if (!key) return
      const values = form.getFieldsValue(true)
      if (media) syncUrls(s.urls, values)
      if (!s.active || (!s.sequence && !s.revision && !s.dirty && !hasContent(values) && !media)) {
        return
      }
      s.dirty = true
      if (media) {
        s.media = true
        void flush()
        return
      }
      setStatus('dirty')
      window.clearTimeout(s.timer)
      s.timer = window.setTimeout(flush, 2000)
      s.deadline ||= window.setTimeout(flush, 15000)
    },
    [key, form, flush],
  )

  function restore() {
    if (!pending) return
    const values = {
      ...pending.fields,
      src: '',
      images: restoreFiles(pending.images),
      files: restoreFiles(pending.files),
    }
    syncUrls(session.current.urls, values)
    apply(values)
    session.current.active = true
    setSavedAt(pending.updatedAt)
    setPending(undefined)
    setStatus('restored')
  }

  async function clear(finish: boolean): Promise<boolean> {
    const s = session.current
    if (!key || (!s.active && !pending)) return false
    s.active = false
    cancelTimers(s)
    await s.queue
    try {
      await writeDraft(key, s.revision)
      s.revision = undefined
      s.sequence = 0
      s.media = s.dirty = false
      syncUrls(s.urls, { name: '', src: '' })
      setPending(undefined)
      setSavedAt(0)
      setStatus('idle')
      s.active = !finish
      return true
    } catch (error: unknown) {
      const conflict = error instanceof DraftConflict
      s.active = !finish && !pending && !conflict
      setStatus(conflict ? 'conflict' : 'error')
      return false
    }
  }

  return { status, savedAt, pending, change, flush, restore, clear }
}

function cancelTimers(state: { timer: number; deadline: number }) {
  window.clearTimeout(state.timer)
  window.clearTimeout(state.deadline)
  state.timer = state.deadline = 0
}

function syncUrls(urls: Set<string>, values: FormValues) {
  const next = new Set([...(values.images ?? []), ...(values.files ?? [])].map((file) => file.url))
  urls.forEach((url) => {
    if (!next.has(url)) URL.revokeObjectURL(url)
  })
  urls.clear()
  next.forEach((url) => {
    if (url?.startsWith('blob:')) urls.add(url)
  })
}

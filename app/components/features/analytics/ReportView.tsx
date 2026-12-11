'use client'

import { useEffect, useRef } from 'react'

interface ReportViewProps {
  id: string
  type?: string
  onViewCountReceived?: (count: number) => void
}

export const ReportView = ({
  id,
  type = 'FREE_PATTERN',
  onViewCountReceived,
}: ReportViewProps): null => {
  const onViewCountReceivedRef = useRef(onViewCountReceived)
  const requestedViewKey = useRef<string | null>(null)

  useEffect(() => {
    onViewCountReceivedRef.current = onViewCountReceived
  }, [onViewCountReceived])

  useEffect(() => {
    if (typeof window === 'undefined' || document.visibilityState === 'hidden') {
      return
    }

    const key = `${type}:${id}`
    if (requestedViewKey.current === key) {
      return
    }
    requestedViewKey.current = key

    // Fire-and-forget request: `keepalive` lets it finish even if the user
    // navigates away, so we intentionally do NOT abort it on cleanup.
    fetch('/api/views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, type }),
      keepalive: true,
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`View reporting returned ${res.status}`)
        }

        const data: unknown = await res.json()
        if (
          requestedViewKey.current === key &&
          typeof data === 'object' &&
          data !== null &&
          'viewCount' in data &&
          typeof data.viewCount === 'number'
        ) {
          onViewCountReceivedRef.current?.(data.viewCount)
        }
      })
      .catch((error: unknown) => {
        console.error('Failed to report a view:', error)
      })
  }, [id, type])

  return null
}

'use client'

import { useEffect } from 'react'

import { observeScrollAnimations } from '@/app/lib/utils/scroll'

import type { RefObject } from 'react'

export function useScrollReveal(
  containerRef: RefObject<HTMLElement | null>,
  routeKey: string,
  selector?: string,
): void {
  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    return observeScrollAnimations(container, selector)
  }, [containerRef, routeKey, selector])
}

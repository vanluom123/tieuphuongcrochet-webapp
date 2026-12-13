'use client'

import { useEffect } from 'react'
import Script from 'next/script'

import { useSession } from 'next-auth/react'

import { USER_ROLES } from '@/app/lib/constants'

import type { ReactNode } from 'react'

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
const AD_CLIENT_ID = process.env.NEXT_PUBLIC_AD_CLIENT_ID
const ADSENSE_IDLE_TIMEOUT_MS = 2000

const ADSENSE_SCRIPT_SELECTOR =
  'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
const ADSENSE_AD_SELECTOR = [
  'ins.adsbygoogle',
  '.google-auto-placed',
  '.adsbygoogle-noablate',
  '#google-anno-sa',
  '.google-anno-sa',
  '.google-anno-sc',
  '[id^="google-anno-"]',
  'iframe[id^="aswift_"]',
  'iframe[name^="aswift_"]',
  'iframe[id^="google_ads_iframe"]',
  'iframe[name^="google_ads_iframe"]',
  'iframe[src*="googleads"]',
  'iframe[src*="doubleclick.net"]',
  'iframe[src*="googlesyndication.com"]',
  'div[id^="aswift_"]',
  'div[id*="google_ads"]',
  '[data-google-query-id]',
].join(', ')

export default function GoogleTag(): ReactNode {
  const { data: session, status } = useSession()
  const isPremium = session?.user?.role === USER_ROLES.PREMIUM_USER
  const isSessionLoaded = status !== 'loading'

  useEffect(() => {
    if (!isSessionLoaded || !isPremium) {
      return
    }

    // Removing the <script> tag does not cancel an in-flight AdSense load,
    // so the observer below is what actually keeps a Premium session ad-free.
    removeAdsense()
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        removeAdsenseNodes(mutation.addedNodes)
      }
    })
    observer.observe(document.documentElement, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      document.body?.classList.remove('google-anno-skip')
    }
  }, [isSessionLoaded, isPremium])

  useEffect(() => {
    if (!isSessionLoaded || isPremium || !AD_CLIENT_ID) {
      return
    }
    if (document.querySelector(ADSENSE_SCRIPT_SELECTOR)) {
      return
    }

    return scheduleIdle(() => {
      injectAdsenseScript(AD_CLIENT_ID)
    })
  }, [isSessionLoaded, isPremium])

  if (!GA_MEASUREMENT_ID) {
    return null
  }

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
      />
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: [
            'window.dataLayer = window.dataLayer || [];',
            'function gtag(){dataLayer.push(arguments);}',
            "gtag('js', new Date());",
            `gtag('config', '${GA_MEASUREMENT_ID}');`,
          ].join('\n'),
        }}
      />
    </>
  )
}

function injectAdsenseScript(clientId: string): void {
  if (document.querySelector(ADSENSE_SCRIPT_SELECTOR)) {
    return
  }
  const script = document.createElement('script')
  script.async = true
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`
  script.crossOrigin = 'anonymous'
  document.head.appendChild(script)
}

function scheduleIdle(task: () => void): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(task, { timeout: ADSENSE_IDLE_TIMEOUT_MS })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(task, 0)
  return () => window.clearTimeout(id)
}

function removeAdsense(): void {
  document.body?.classList.add('google-anno-skip')
  document.querySelectorAll(ADSENSE_SCRIPT_SELECTOR).forEach((node) => node.remove())
  document.querySelectorAll(ADSENSE_AD_SELECTOR).forEach((node) => node.remove())
}

function removeAdsenseNodes(nodes: NodeList): void {
  if (nodes.length === 0) {
    return
  }
  nodes.forEach((node) => {
    if (!(node instanceof Element)) {
      return
    }
    if (node.matches(ADSENSE_AD_SELECTOR)) {
      node.remove()
    } else {
      node.querySelectorAll(ADSENSE_AD_SELECTOR).forEach((slot) => slot.remove())
    }
  })
}

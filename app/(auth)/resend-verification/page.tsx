import { Suspense } from 'react'

import { getTranslations } from 'next-intl/server'

import AuthRouteRedirect from '@/app/components/features/auth/AuthRouteRedirect'
import { ROUTE_PATH } from '@/app/lib/constants'

import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('ResendVerification')
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.RESEND_VERIFICATION}`,
      type: 'website',
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_URL}/opengraph-image.jpg`,
          width: 1200,
          height: 630,
          alt: 'Resend Verification Tieu Phuong Crochet',
        },
      ],
    },
  }
}

export default function ResendVerificationPage() {
  return (
    <Suspense fallback={null}>
      <AuthRouteRedirect auth="resend_verification" />
    </Suspense>
  )
}

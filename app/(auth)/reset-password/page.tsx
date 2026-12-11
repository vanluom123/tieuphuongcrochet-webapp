import { getTranslations } from 'next-intl/server'

import ResetPassword from './ResetPassword'

import type { Metadata } from 'next'

interface ResetPasswordPageProps {
  readonly searchParams: Promise<{
    token?: string
  }>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('ResetPassword')
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${process.env.NEXT_PUBLIC_URL}/reset-password`,
      type: 'website',
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_URL}/opengraph-image.jpg`,
          width: 1200,
          height: 630,
          alt: 'Reset Password Tieu Phuong Crochet',
        },
      ],
    },
  }
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams

  return <ResetPassword token={token ?? ''} />
}

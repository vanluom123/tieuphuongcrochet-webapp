import { getTranslations } from 'next-intl/server'

import { ROUTE_PATH } from '@/app/lib/constants'

import ProfileDetail from '../Profile'

import type { Metadata } from 'next'

interface ProfilePageProps {
  readonly params: Promise<{
    slug: string
  }>
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Profile')
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.PROFILE}`,
    },
  }
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { slug } = await params

  return <ProfileDetail userId={slug} />
}

import { getTranslations } from 'next-intl/server'

import { ROUTE_PATH } from '@/app/lib/constants'

import NotificationsPage from './Notification'

import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Notification')
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.NOTIFICATIONS}`,
    },
  }
}

export default function Notifications() {
  return <NotificationsPage />
}

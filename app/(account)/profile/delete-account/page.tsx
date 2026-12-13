import { getTranslations } from 'next-intl/server'

import { ROUTE_PATH } from '@/app/lib/constants'

import DeleteAccount from './DeleteAccount'

import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Profile')
  return {
    title: t('delete_account.title'),
    description: t('delete_account.description'),
    openGraph: {
      title: t('delete_account.title'),
      description: t('delete_account.description'),
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.PROFILE}/delete-account`,
    },
  }
}

export default function DeleteAccountPage() {
  return <DeleteAccount />
}

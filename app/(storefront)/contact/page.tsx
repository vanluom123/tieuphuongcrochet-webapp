import { getTranslations } from 'next-intl/server'

import StructuredData, {
  createContactPageSchema,
} from '@/app/components/ui/structured-data/StructuredData'
import { ROUTE_PATH } from '@/app/lib/constants'

import Contact from './Contact'

import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Contact')
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${process.env.NEXT_PUBLIC_URL}${ROUTE_PATH.CONTACT}`,
    },
  }
}

export default async function Page() {
  const t = await getTranslations('Contact')

  return (
    <>
      <StructuredData
        data={createContactPageSchema({
          title: t('title'),
          description: t('description'),
          phone: '0969545937',
          email: 'thamphuong.crochet@gmail.com',
        })}
      />
      <Contact />
    </>
  )
}

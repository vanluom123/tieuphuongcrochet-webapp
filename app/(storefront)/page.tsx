import { Suspense } from 'react'

import { getTranslations } from 'next-intl/server'

import Home from '@/app/components/features/home/Home'
import StructuredData, {
  createWebPageSchema,
} from '@/app/components/ui/structured-data/StructuredData'
import { fetchHomeData } from '@/app/lib/services/homeService'

import type { Metadata } from 'next'
import type { HomeData } from '@/app/lib/types'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('App')

  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${process.env.NEXT_PUBLIC_URL}`,
      siteName: t('title'),
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_URL}/opengraph-image.jpg`,
          width: 1200,
          height: 630,
          alt: t('title'),
        },
      ],
      locale: 'vi_VN',
      type: 'website',
    },
  }
}

async function HomeContent({ homeDataPromise }: { homeDataPromise: Promise<HomeData> }) {
  const { blogs, freePatterns, products } = await homeDataPromise
  return <Home blogs={blogs} freePatterns={freePatterns} products={products} />
}

export default async function Page() {
  const homeDataPromise = fetchHomeData()
  const t = await getTranslations('App')

  return (
    <>
      <StructuredData
        data={createWebPageSchema({
          title: t('title'),
          description: t('description'),
          url: `${process.env.NEXT_PUBLIC_URL}` || 'https://www.tieuphuongcrochet.com',
        })}
      />
      <Suspense fallback={null}>
        <HomeContent homeDataPromise={homeDataPromise} />
      </Suspense>
    </>
  )
}

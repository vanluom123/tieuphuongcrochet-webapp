'use client'

import dynamic from 'next/dynamic'

import { Divider } from 'antd'
import { useTranslations } from 'next-intl'

import IntroductionCard from '@/app/components/features/catalog/DetailIntroCard'
import CommentSection from '@/app/components/features/comments/CommentSection'
import ViewDetailWrapper from '@/app/components/ui/detail-shell'

import type { Product } from '@/app/lib/types'

const ViewImagesList = dynamic(() => import('@/app/components/ui/image-gallery'), { ssr: false })

export default function ProductDetail({ product }: { product: Product }) {
  const t = useTranslations('Shop')

  return (
    <ViewDetailWrapper isShowAlert alertMessage={t('note')} alertType="info">
      <IntroductionCard isPreviewAvatar={false} data={product} />
      <Divider />
      <ViewImagesList
        images={product?.images}
        name="product"
        contentTitle={t('detail')}
        content={product?.content}
      />
      <CommentSection id={product?.id?.toString() || ''} type="product" />
    </ViewDetailWrapper>
  )
}

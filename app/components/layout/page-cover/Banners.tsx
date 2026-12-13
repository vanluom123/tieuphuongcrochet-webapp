'use client'

import React, { memo, useMemo } from 'react'

import { Carousel } from 'antd'

import { getBannersByType } from '@/app/lib/utils'

import BannerItem from './BannerItem'

import type { Banner } from '@/app/lib/types'

import styles from './BannerItem.module.scss'

const DOTS_CONFIG = { className: 'dots-custom' } as const

interface BannersListProps {
  banners: Banner[]
}

const BannersList = ({ banners }: BannersListProps) => {
  const homeBanners = useMemo(() => getBannersByType(banners, 'Home'), [banners])

  return (
    <div className={`${styles.bannerWrap} banner-wrap`}>
      <Carousel autoplay fade waitForAnimate dots={DOTS_CONFIG}>
        {homeBanners.map((b, index) => (
          <BannerItem key={`banner_${index}`} banner={b} />
        ))}
      </Carousel>
    </div>
  )
}

export default memo(BannersList)

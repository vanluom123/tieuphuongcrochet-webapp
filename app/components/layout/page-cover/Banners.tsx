import React from 'react'
import { Carousel } from 'antd'

import { getBannersByType } from '@/app/lib/utils'

import BannerItem from './BannerItem'

import type { Banner } from '@/app/lib/types'

import styles from './BannerItem.module.scss'

interface BannersListProps {
  banners: Banner[]
}

const BannersList = ({ banners }: BannersListProps) => {
  return (
    <div className={`${styles.bannerWrap} banner-wrap`}>
      <Carousel autoplay fade waitForAnimate dots={{ className: 'dots-custom' }}>
        {getBannersByType(banners, 'Home').map((b, index) => (
          <BannerItem key={`banner_${index}`} banner={b} />
        ))}
      </Carousel>
    </div>
  )
}

export default BannersList

'use client'

import { memo, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchHomeData } from '@/app/lib/services/homeService'

import BannersList from './Banners'
import BreadCrumbs from './BreadCrumbs'

import type { Banner } from '@/app/lib/types'

const CoverPage = () => {
  const [banners, setBanners] = useState<Banner[]>([])
  const pathname = usePathname()

  useEffect(() => {
    let cancelled = false
    fetchHomeData()
      .then((data) => {
        if (!cancelled) {
          setBanners(data.banners || [])
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          console.error('Error fetching banners:', error)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  if (pathname === ROUTE_PATH.HOME) {
    return <BannersList banners={banners} />
  }

  return <BreadCrumbs pathname={pathname} banners={banners} />
}

export default memo(CoverPage)

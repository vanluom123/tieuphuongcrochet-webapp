'use client'

import { memo, useCallback, useMemo } from 'react'
import Link from 'next/link'

import { Breadcrumb } from 'antd'
import { useTranslations } from 'next-intl'

import { BREADCRUMB, ROUTE_PATH } from '@/app/lib/constants'
import { getBannersByType } from '@/app/lib/utils'
import breadcrumb_background from '@/public/breadcrumb.jpg'

import type { BreadcrumbProps } from 'antd'
import type { Banner, TBannerType } from '@/app/lib/types'

import styles from './BreadCrumbs.module.scss'

const EMPTY_BANNERS: Banner[] = []

type BreadcrumbRouteItem = {
  path: string
  title: string
}

interface BreadCrumbsProps {
  pathname: string
  banners?: Banner[]
}

const BreadCrumbs = ({ pathname = '', banners = EMPTY_BANNERS }: BreadCrumbsProps) => {
  const t = useTranslations('MenuNav')

  const { crumbs, titlePage, bannerType } = useMemo(() => {
    const pathSegments = pathname.split('/')

    const crumbs = pathSegments.reduce<BreadcrumbRouteItem[]>((acc, crumb) => {
      if (crumb === '') {
        acc.push({ path: ROUTE_PATH.HOME, title: 'home' })
      } else {
        const link = BREADCRUMB.find((nav) => nav.path.includes(crumb))
        if (link) {
          acc.push({ path: link.path, title: link.name })
        } else if (crumb) {
          acc.push({ path: crumb, title: 'Breadcrumb.detail' })
        }
      }
      return acc
    }, [])

    const titlePage = crumbs[crumbs.length - 1]?.title || 'home'
    const bannerType = BREADCRUMB.find((br) => br.path.includes(pathSegments[1]))?.key || ''

    return { crumbs, titlePage, bannerType }
  }, [pathname])

  const backgroundImage = useMemo(() => {
    const bcrBanners = getBannersByType(banners, bannerType as TBannerType)
    return bcrBanners[0]?.fileContent || breadcrumb_background.src
  }, [banners, bannerType])

  const itemRender: NonNullable<BreadcrumbProps['itemRender']> = useCallback(
    (route, _params, items) => {
      const last = items.indexOf(route) === items.length - 1
      const title = typeof route.title === 'string' ? t(route.title) : route.title
      return last ? <span>{title}</span> : <Link href={route.path ?? ROUTE_PATH.HOME}>{title}</Link>
    },
    [t],
  )

  return (
    <div className={styles.breadCrumbsWrap} style={{ backgroundImage: `url(${backgroundImage})` }}>
      <div className="container">
        <div className={styles.breadCrumbsTitle}>
          <h3 className={styles.titlePage}>{t(titlePage)}</h3>
          <Breadcrumb items={crumbs} itemRender={itemRender} />
        </div>
      </div>
    </div>
  )
}

export default memo(BreadCrumbs)

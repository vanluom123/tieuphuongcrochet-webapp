'use client'

import { useEffect, useState } from 'react'
import { Button } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useTranslations } from 'next-intl'

import { fetchBanners, fetchBannerTypes } from '@/app/lib/services/settingService'

import { initialEdittingBanner } from '../BannerForm'
import BannerType from '../BannerType'
import SubscriptionPricingForm from '../SubscriptionPricingForm'
import BannerSection from './BannerSection'
import VideoPopupListSettings from './video-popup-settings/VideoPopupListSettings'

import type { Banner, DataType } from '@/app/lib/types'
import type { EdittingBanner } from '../BannerForm'

import styles from '../SettingPage.module.scss'

type SettingSection = 'banners' | 'video-popup' | 'pricing' | 'banner-types'

interface NavItemConfig {
  key: SettingSection
  label: string
  count?: number
}

export default function StoreSettingsView() {
  const t = useTranslations('VideoPopupList')
  const [activeSection, setActiveSection] = useState<SettingSection>('banners')
  const [showBannerForm, setShowBannerForm] = useState(false)
  const [edittingBanner, setEdittingBanner] = useState<EdittingBanner>(initialEdittingBanner)
  const [bannersList, setBannersList] = useState<Banner[]>([])
  const [initialBanners, setInitialBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [bannerTypes, setBannerTypes] = useState<DataType[]>([])

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchBannerTypes(), fetchBanners()])
      .then(([types, banners]) => {
        if (cancelled) return
        setBannerTypes(types)
        setBannersList(banners)
        setInitialBanners(banners)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const handleRefreshBannerTypes = async () => {
    const types = await fetchBannerTypes()
    setBannerTypes(types)
  }

  const navItems: NavItemConfig[] = [
    { key: 'banners', label: 'Banner trang chủ', count: bannersList.length },
    { key: 'video-popup', label: t('title') },
    { key: 'pricing', label: 'Gói thành viên' },
    { key: 'banner-types', label: 'Loại banner', count: bannerTypes.length },
  ]

  const sectionMeta = {
    banners: {
      title: 'Banner trang chủ',
      subtitle: 'Sắp xếp nội dung hiển thị ở đầu trang và kiểm tra trước khi xuất bản.',
    },
    'video-popup': {
      title: t('title'),
      subtitle: 'Cấu hình danh sách video giới thiệu hiển thị tự động cho khách truy cập.',
    },
    pricing: {
      title: 'Gói thành viên',
      subtitle: 'Thiết lập mức giá thanh toán theo tháng và theo năm cho tài khoản Premium.',
    },
    'banner-types': {
      title: 'Loại banner',
      subtitle: 'Quản lý các vị trí và phân loại banner đang được hỗ trợ trên hệ thống.',
    },
  } satisfies Record<SettingSection, { title: string; subtitle: string }>

  const currentMeta = sectionMeta[activeSection]
  const isEditorVisible = showBannerForm || edittingBanner.isEditting

  return (
    <div className={styles.settingPage}>
      <header className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Cài đặt cửa hàng</h1>
        <p className={styles.pageSubtitle}>
          Quản lý banner trang chủ, video popup, giá gói thành viên và danh mục banner.
        </p>
      </header>

      <div className={styles.workspace}>
        <nav className={styles.navRail} aria-label="Danh mục cài đặt">
          {navItems.map((item) => {
            const isActive = activeSection === item.key
            return (
              <button
                key={item.key}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ''}`}
                onClick={() => setActiveSection(item.key)}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' ? (
                  <span className={styles.navBadge}>{item.count}</span>
                ) : null}
              </button>
            )
          })}
        </nav>

        <section className={styles.panel} aria-label={currentMeta.title}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>{currentMeta.title}</h2>
              <p className={styles.sectionSubtitle}>{currentMeta.subtitle}</p>
            </div>
            {activeSection === 'banners' && !isEditorVisible ? (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setShowBannerForm(true)}
              >
                Thêm banner
              </Button>
            ) : null}
          </div>

          {activeSection === 'banners' ? (
            <BannerSection
              bannersList={bannersList}
              setBannersList={setBannersList}
              bannerTypes={bannerTypes}
              loading={loading}
              initialBanners={initialBanners}
              showBannerForm={showBannerForm}
              setShowBannerForm={setShowBannerForm}
              edittingBanner={edittingBanner}
              setEdittingBanner={setEdittingBanner}
            />
          ) : null}

          {activeSection === 'video-popup' ? <VideoPopupListSettings /> : null}

          {activeSection === 'pricing' ? <SubscriptionPricingForm /> : null}

          {activeSection === 'banner-types' ? (
            <BannerType
              bannerTypes={bannerTypes}
              onRefresh={handleRefreshBannerTypes}
              loading={loading}
            />
          ) : null}
        </section>
      </div>
    </div>
  )
}

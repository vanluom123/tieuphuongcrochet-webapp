'use client'

import { useEffect, useRef, useState } from 'react'
import { Button, Popconfirm, Spin, Tag } from 'antd'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons'

import BannerItem from '@/app/components/layout/page-cover/BannerItem'
import { notification } from '@/app/lib/notify'
import { createUpdateBanners, fetchBanners } from '@/app/lib/services/settingService'
import { uid } from '@/app/lib/utils'

import BannerForm, { initialEdittingBanner } from '../BannerForm'

import type { Banner, DataType, IBannerType } from '@/app/lib/types'
import type { EdittingBanner } from '../BannerForm'

import styles from '../SettingPage.module.scss'

interface BannerSectionProps {
  bannersList: Banner[]
  setBannersList: (value: Banner[] | ((prev: Banner[]) => Banner[])) => void
  bannerTypes: DataType[]
  loading: boolean
  initialBanners: Banner[]
  showBannerForm: boolean
  setShowBannerForm: (open: boolean) => void
  edittingBanner: EdittingBanner
  setEdittingBanner: (value: EdittingBanner) => void
}

export default function BannerSection({
  bannersList,
  setBannersList,
  bannerTypes,
  loading,
  initialBanners,
  showBannerForm,
  setShowBannerForm,
  edittingBanner,
  setEdittingBanner,
}: BannerSectionProps) {
  const [isUpdatedBList, setIsUpdatedBList] = useState(false)
  const [savingBanners, setSavingBanners] = useState(false)
  const savedBannersRef = useRef<Banner[]>(initialBanners)

  useEffect(() => {
    savedBannersRef.current = initialBanners
  }, [initialBanners])

  const handleRefreshBanners = async () => {
    const banners = await fetchBanners()
    setBannersList(banners)
    savedBannersRef.current = banners
  }

  const onSaveBanners = async () => {
    if (bannersList.length === 0) {
      notification.warning({ message: 'Phải có ít nhất 1 banner' })
      return
    }
    setSavingBanners(true)
    try {
      const res = await createUpdateBanners(bannersList)
      if (res.success) {
        notification.success({
          message: 'Success',
          description: 'Banners updated successfully',
        })
      } else {
        notification.error({
          message: 'Failed',
          description: 'An error occurred while updating the banner',
        })
      }
      savedBannersRef.current = bannersList
      setIsUpdatedBList(false)
    } finally {
      setSavingBanners(false)
    }
  }

  const onDiscardBanners = () => {
    setBannersList(savedBannersRef.current)
    setIsUpdatedBList(false)
    setEdittingBanner(initialEdittingBanner)
    setShowBannerForm(false)
  }

  const onEditBanner = (banner: Banner, index: number) => {
    setEdittingBanner({
      isEditting: true,
      index,
      image: [
        {
          fileContent: banner.fileContent,
          fileName: banner.fileName,
          url: banner.fileContent,
          name: banner.fileName,
          uid: banner.id || uid(),
        },
      ],
      banner,
    })
    setShowBannerForm(true)
  }

  const onDeleteBanner = (index: number) => {
    setBannersList((prev) => prev.filter((_, i) => i !== index))
    setIsUpdatedBList(true)
  }

  const getBannerTypeName = (id?: string, bannerType?: IBannerType) => {
    return id ? bannerTypes.find((bt) => bt.key === id)?.name : bannerType?.name
  }

  const isEditorVisible = showBannerForm || edittingBanner.isEditting

  return (
    <div>
      {isEditorVisible ? (
        <div className={styles.bannerEditor}>
          <div className={styles.bannerEditorHeader}>
            <h3 className={styles.bannerEditorTitle}>
              {edittingBanner.isEditting ? 'Chỉnh sửa banner' : 'Thêm banner mới'}
            </h3>
          </div>
          <BannerForm
            bannerTypes={bannerTypes}
            bannersList={bannersList}
            edittingBanner={edittingBanner}
            setEdittingBanner={setEdittingBanner}
            SetBannersList={setBannersList}
            setIsUpdatedBList={setIsUpdatedBList}
            onRefresh={handleRefreshBanners}
            onClose={() => setShowBannerForm(false)}
          />
        </div>
      ) : null}

      <Spin spinning={loading}>
        {bannersList.length === 0 ? (
          <div className={styles.emptyState}>
            Chưa có banner nào. Nhấn &ldquo;Thêm banner&rdquo; để tạo banner đầu tiên.
          </div>
        ) : (
          <div className={styles.bannerList}>
            {bannersList.map((item, index) => {
              const typeName = getBannerTypeName(item.bannerTypeId, item.bannerType)
              return (
                <article className={styles.bannerRow} key={item.id ?? `banner-${index}`}>
                  <div className={styles.bannerPreview}>
                    <BannerItem banner={item} variant="preview" classNames="banner-item__preview" />
                  </div>

                  <div className={styles.bannerInfo}>
                    <div className={styles.bannerTitleRow}>
                      <h3 className={styles.bannerTitle}>{item.title || `Banner #${index + 1}`}</h3>
                      {typeName ? <Tag>{typeName}</Tag> : null}
                      <Tag color={item.active ? 'green' : 'default'}>
                        {item.active ? 'Đang hiển thị' : 'Đang ẩn'}
                      </Tag>
                    </div>
                    {item.content ? <p className={styles.bannerContent}>{item.content}</p> : null}
                    {item.url ? (
                      <span className={styles.bannerUrl} title={item.url}>
                        {item.url}
                      </span>
                    ) : null}
                  </div>

                  <div className={styles.bannerActions}>
                    <Button
                      icon={<EditOutlined />}
                      aria-label="Sửa banner"
                      title="Sửa"
                      disabled={edittingBanner.isEditting}
                      onClick={() => onEditBanner(item, index)}
                    />
                    <Popconfirm
                      title="Xóa banner này khỏi danh sách?"
                      okText="Xóa"
                      cancelText="Hủy"
                      onConfirm={() => onDeleteBanner(index)}
                    >
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                        aria-label="Xóa banner"
                        title="Xóa"
                        disabled={edittingBanner.isEditting}
                      />
                    </Popconfirm>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </Spin>

      {isUpdatedBList ? (
        <div className={styles.saveBar} role="status" aria-live="polite">
          <span className={styles.saveBarText}>Bạn có thay đổi chưa lưu ở danh sách banner.</span>
          <div className={styles.bannerActions}>
            <Button disabled={savingBanners} onClick={onDiscardBanners}>
              Hủy thay đổi
            </Button>
            <Button
              type="primary"
              loading={savingBanners}
              disabled={edittingBanner.isEditting}
              onClick={onSaveBanners}
            >
              Lưu thay đổi
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

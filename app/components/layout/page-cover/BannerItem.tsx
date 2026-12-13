import Link from 'next/link'
import { Button } from 'antd'
import { useTranslations } from 'next-intl'

import CustomNextImage from '@/app/components/ui/aspect-image/AspectImage'

import type { Banner } from '@/app/lib/types'

import styles from './BannerItem.module.scss'

interface BannerItemProps {
  banner: Banner
  classNames?: string
  variant?: 'hero' | 'preview'
}

const BannerItem = ({ banner, classNames, variant = 'hero' }: BannerItemProps) => {
  const { fileContent, title, content, url, textColor } = banner
  const t = useTranslations('Btn')
  const isPreview = variant === 'preview'
  const rootClassName = isPreview ? styles.bannerPreviewItem : `${styles.bannerItem} banner-item`
  const infoClassName = isPreview
    ? `${styles.bannerPreviewInfor} banner-item__infor`
    : `${styles.bannerInfor} banner-item__infor`

  return (
    <div className={`${rootClassName}${classNames ? ` ${classNames}` : ''}`}>
      {fileContent && (
        <div className={styles.bannerImageContainer}>
          <CustomNextImage
            src={fileContent}
            alt={title || 'Banner'}
            className={`${styles.bannerImage} banner-image`}
            aspectRatio="56.25%"
            objectFit="scale-down"
          />
        </div>
      )}
      <div className={infoClassName}>
        {title && (
          <h4 style={{ color: textColor || '#FFFFFF' }} className={`${styles.title} title`}>
            {title}
          </h4>
        )}
        {content && (
          <h5 style={{ color: textColor || '#FFFFFF' }} className={`${styles.content} content`}>
            {content}
          </h5>
        )}
        {url && (
          <Link href={url}>
            <Button className={`${styles.btnView} btn-view`} type="primary" size="small">
              {t('btn_view_detail')}
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}

export default BannerItem

import React, { memo } from 'react'

import { Card, Image } from 'antd'

import { SOCIAL_LINKS } from '@/app/lib/constants'
import logo from '@/public/logo.png'

import type { StaticImageData } from 'next/image'

import styles from './SocialLinksBox.module.scss'

const { Meta } = Card

interface SocialBoxProps {
  textColor?: string
  src?: StaticImageData
  social: string
  url?: string
  description?: string
}

const SocialBox = ({ textColor, src, social, url, description }: SocialBoxProps) => {
  return (
    <a
      href={url || SOCIAL_LINKS.FACEBOOK}
      target="_blank"
      rel="noreferrer"
      className={styles.cardSocial}
    >
      <Card
        className="card-item"
        variant="borderless"
        hoverable
        cover={
          <Image
            preview={false}
            alt={social || 'Tiệm len Tiểu Phương'}
            src={src?.src || logo.src}
          />
        }
      >
        <Meta
          title={<span style={{ color: textColor || '#333' }}>{social}</span>}
          description={description}
        />
      </Card>
    </a>
  )
}

export default memo(SocialBox)

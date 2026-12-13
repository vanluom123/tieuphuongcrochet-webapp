'use client'

import Image from 'next/image'

import { Button, Flex } from 'antd'

import { message } from '@/app/lib/notify'
import { checkMobile } from '@/app/lib/utils'
import facebook from '@/public/facebook.png'
import messenger from '@/public/messenger.png'
import zalo from '@/public/zalo.png'

import type { StaticImageData } from 'next/image'

import styles from './ShareButton.module.scss'

type SharePlatform = 'facebook' | 'messenger' | 'zalo'

interface SharePopupButtonProps {
  platform: SharePlatform
  appId?: string
  redirectUri?: string
}

const PLATFORM_LABELS = {
  facebook: 'Facebook',
  messenger: 'Messenger',
  zalo: 'Zalo',
} as const satisfies Record<SharePlatform, string>

const PLATFORM_LOGOS = {
  facebook,
  messenger,
  zalo,
} as const satisfies Record<SharePlatform, StaticImageData>

export default function SharePopupButton({ platform, appId, redirectUri }: SharePopupButtonProps) {
  const handleClick = (): void => {
    const currentUrl = window.location.href
    let shareUrl = ''
    const isMobile = checkMobile() || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

    switch (platform) {
      case 'facebook': {
        const encodedUrl = encodeURIComponent(currentUrl)
        shareUrl = isMobile
          ? `fb://facewebmodal/f?href=https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
          : `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
        break
      }
      case 'messenger': {
        if (!appId || !redirectUri) {
          message.error('Messenger cần appId và redirectUri')
          return
        }
        shareUrl = `https://www.facebook.com/dialog/send?app_id=${appId}&link=${encodeURIComponent(
          currentUrl,
        )}&redirect_uri=${encodeURIComponent(redirectUri)}`
        break
      }
      case 'zalo': {
        if (!isMobile) {
          message.warning('Zalo chỉ hỗ trợ chia sẻ trên thiết bị di động.')
          return
        }
        break
      }
      default:
        return
    }

    window.open(shareUrl, '_blank', 'width=600,height=400,noopener,noreferrer')
  }

  return (
    <Button type="text" onClick={handleClick} className={styles.shareSocialButton}>
      <Flex vertical justify="center" align="center" gap="small">
        <Image
          width={32}
          height={32}
          src={PLATFORM_LOGOS[platform]}
          alt={`Logo ${PLATFORM_LABELS[platform]}`}
        />
        <span>{PLATFORM_LABELS[platform]}</span>
      </Flex>
    </Button>
  )
}

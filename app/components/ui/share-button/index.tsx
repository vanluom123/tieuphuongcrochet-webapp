'use client'

import { useCallback, useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

import { Button, Flex, FloatButton, Input, Modal, Space } from 'antd'
import { useTranslations } from 'next-intl'

import { message } from '@/app/lib/notify'
import share from '@/public/share.png'

import styles from './ShareButton.module.scss'

const SharePopupButton = dynamic(() => import('./SharePopupButton'), { ssr: false })

const FULL_WIDTH_STYLE = { width: '100%' } as const
const SHARE_ICON = <Image width={20} height={20} src={share} alt="Share icon" />

const ShareButton = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const t = useTranslations('ShareButton')
  const pathname = usePathname()
  const url = `${process.env.NEXT_PUBLIC_URL ?? ''}${pathname}`

  const handleOpen = useCallback(() => setIsModalOpen(true), [])
  const handleClose = useCallback(() => setIsModalOpen(false), [])

  const handleCopyLink = useCallback(async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(url)
      message.success(t('copySuccess'))
      setIsModalOpen(false)
    } catch {
      message.error(t('copyError'))
    }
  }, [url, t])

  return (
    <>
      <FloatButton
        shape="circle"
        className="float-share-button"
        onClick={handleOpen}
        icon={SHARE_ICON}
      />
      {isModalOpen ? (
        <Modal
          className={styles.shareModal}
          title={t('modalTitle')}
          open
          width={400}
          centered
          footer={
            <Space.Compact style={FULL_WIDTH_STYLE}>
              <Input readOnly value={url} style={FULL_WIDTH_STYLE} />
              <Button onClick={() => void handleCopyLink()}>{t('copyText')}</Button>
            </Space.Compact>
          }
          onCancel={handleClose}
        >
          <Flex align="center" justify="center">
            <SharePopupButton platform="facebook" />
            <SharePopupButton platform="zalo" />
          </Flex>
        </Modal>
      ) : null}
    </>
  )
}

export default ShareButton

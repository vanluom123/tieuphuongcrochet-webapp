'use client'

import { useCallback, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

import { Alert, Button, Checkbox, Flex, Space, Typography } from 'antd'
import { signOut } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import { ROUTE_PATH } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'

import type { CheckboxChangeEvent } from 'antd/es/checkbox'

const { Title, Text } = Typography

const CONSEQUENCE_KEYS = [
  'delete_account.consequence_1',
  'delete_account.consequence_2',
  'delete_account.consequence_3',
  'delete_account.consequence_4',
] as const

const DeleteAccount = () => {
  const t = useTranslations('Profile')
  const router = useRouter()
  const [isDownloadConfirmed, setIsDownloadConfirmed] = useState(false)
  const [isDeleteConfirmed, setIsDeleteConfirmed] = useState(false)
  const [isDeleting, startDeleteTransition] = useTransition()

  const canDelete = isDownloadConfirmed && isDeleteConfirmed

  const handleDownloadChange = useCallback((event: CheckboxChangeEvent) => {
    setIsDownloadConfirmed(event.target.checked)
  }, [])

  const handleDeleteChange = useCallback((event: CheckboxChangeEvent) => {
    setIsDeleteConfirmed(event.target.checked)
  }, [])

  const handleCancel = useCallback(() => {
    router.back()
  }, [router])

  const handleDeleteAccount = useCallback(() => {
    if (!canDelete) {
      notification.error({
        message: t('delete_account.error'),
        description: t('delete_account.check_confirmations'),
      })
      return
    }

    startDeleteTransition(async () => {
      try {
        await signOut({ callbackUrl: ROUTE_PATH.HOME })

        notification.success({
          message: t('delete_account.success'),
          description: t('delete_account.success_description'),
        })
      } catch (error: unknown) {
        console.error('Error deleting account:', error)
        notification.error({
          message: t('delete_account.error'),
          description: t('delete_account.error_description'),
        })
      }
    })
  }, [canDelete, t])

  return (
    <div className="delete-account-page container">
      <Flex vertical gap={24}>
        <Title level={2}>{t('delete_account.title')}</Title>

        <Alert
          type="warning"
          showIcon
          message={t('delete_account.warning_title')}
          description={t('delete_account.warning_description')}
        />

        <Space direction="vertical">
          <Title level={4}>{t('delete_account.what_happens')}</Title>
          {CONSEQUENCE_KEYS.map((key) => (
            <Text key={key}>{t(key)}</Text>
          ))}
        </Space>

        <Space direction="vertical">
          <Checkbox checked={isDownloadConfirmed} onChange={handleDownloadChange}>
            {t('delete_account.confirm_download')}
          </Checkbox>
          <Checkbox checked={isDeleteConfirmed} onChange={handleDeleteChange}>
            {t('delete_account.confirm_delete')}
          </Checkbox>
        </Space>

        <Flex gap={16}>
          <Button
            type="primary"
            danger
            loading={isDeleting}
            onClick={handleDeleteAccount}
            disabled={!canDelete}
          >
            {t('delete_account.delete_button')}
          </Button>
          <Button onClick={handleCancel}>{t('delete_account.cancel_button')}</Button>
        </Flex>
      </Flex>
    </div>
  )
}

export default DeleteAccount

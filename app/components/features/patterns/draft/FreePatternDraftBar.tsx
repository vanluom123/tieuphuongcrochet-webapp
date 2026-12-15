'use client'

import { memo } from 'react'

import {
  CheckCircleOutlined,
  CloudSyncOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  HistoryOutlined,
} from '@ant-design/icons'
import { Button, Popconfirm } from 'antd'
import { useTranslations } from 'next-intl'

import { getCurrentDate } from '@/app/lib/utils/date'

import type { ReactNode } from 'react'

import type { DraftSaveStatus } from './freePatternDraft.types'

import styles from './FreePatternDraftBar.module.scss'

interface FreePatternDraftBarProps {
  status: DraftSaveStatus
  onDiscard: () => void | Promise<void>
  disabled?: boolean
}

const RESTORED_ICON = <HistoryOutlined className={styles.draftIcon} aria-hidden="true" />
const SAVING_ICON = <CloudSyncOutlined spin className={styles.draftIcon} aria-hidden="true" />
const SAVED_ICON = <CheckCircleOutlined className={styles.draftIcon} aria-hidden="true" />
const ERROR_ICON = (
  <ExclamationCircleOutlined
    className={`${styles.draftIcon} ${styles.draftIconError}`}
    aria-hidden="true"
  />
)
const DELETE_ICON = <DeleteOutlined />

const FreePatternDraftBar = memo(function FreePatternDraftBar({
  status,
  onDiscard,
  disabled = false,
}: FreePatternDraftBarProps) {
  const t = useTranslations('FreePattern')

  if (status.status === 'idle') {
    return null
  }

  let icon: ReactNode = SAVED_ICON
  let messageText = ''

  if (status.status === 'restored') {
    icon = RESTORED_ICON
    messageText = t('Draft.restored', { time: getCurrentDate(status.savedAt, 'HH:mm') })
  } else if (status.status === 'saving') {
    icon = SAVING_ICON
    messageText = t('Draft.saving')
  } else if (status.status === 'saved') {
    icon = SAVED_ICON
    messageText = t('Draft.saved', { time: getCurrentDate(status.savedAt, 'HH:mm') })
  } else {
    icon = ERROR_ICON
    messageText = t('Draft.error')
  }

  const barClassName =
    status.status === 'error' ? `${styles.draftBar} ${styles.draftBarError}` : styles.draftBar

  return (
    <div className={barClassName} role="status" aria-live="polite">
      <div className={styles.draftMeta}>
        {icon}
        <span className={styles.draftMessage}>{messageText}</span>
      </div>
      <Popconfirm
        title={t('Draft.discardConfirmTitle')}
        description={t('Draft.discardConfirmDesc')}
        okText={t('Draft.discard')}
        cancelText={t('Btn.cancel')}
        okButtonProps={{ danger: true }}
        onConfirm={onDiscard}
        disabled={disabled}
      >
        <Button
          type="text"
          danger
          size="small"
          icon={DELETE_ICON}
          disabled={disabled}
          className={styles.draftDiscardButton}
        >
          {t('Draft.discard')}
        </Button>
      </Popconfirm>
    </div>
  )
})

export default FreePatternDraftBar

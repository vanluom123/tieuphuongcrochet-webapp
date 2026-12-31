'use client'

import { useState } from 'react'

import { Button, Flex, Modal, Typography } from 'antd'
import { useLocale, useTranslations } from 'next-intl'

import type { ReactElement } from 'react'
import type { DraftControls } from './useFreePatternDraft'

import styles from './DraftBar.module.scss'

interface DraftBarProps {
  draft: DraftControls
  leaving: boolean
  disabled: boolean
  onExit: () => void
  onStay: () => void
  onReset: () => void
}

export default function DraftBar({
  draft,
  leaving,
  disabled,
  onExit,
  onStay,
  onReset,
}: DraftBarProps): ReactElement {
  const t = useTranslations('FreePattern.Draft')
  const locale = useLocale()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const { status, pending, savedAt } = draft
  const blocked = status === 'conflict' || status === 'unavailable'
  const failed = blocked || status === 'error'
  const message =
    status === 'idle' || status === 'loading' ? null : (
      <Typography.Text role="status" type={failed ? 'danger' : 'secondary'}>
        {t(status, { time: new Date(savedAt).toLocaleTimeString(locale) })}
      </Typography.Text>
    )

  async function discard() {
    setBusy(true)
    const cleared = await draft.clear(false)
    setBusy(false)
    setConfirming(false)
    if (!cleared) return
    onReset()
    if (leaving) onExit()
  }

  async function saveAndExit() {
    setBusy(true)
    const saved = await draft.flush()
    setBusy(false)
    if (saved) onExit()
  }

  const remove = !blocked && (
    <Button danger type="text" disabled={busy || disabled} onClick={() => setConfirming(true)}>
      {t('discard')}
    </Button>
  )
  return (
    <>
      {message && !pending && !leaving && (
        <Flex className={styles.bar} align="center" justify="center" gap="small" wrap>
          {message}
          {status === 'error' && (
            <Button disabled={disabled} onClick={() => void draft.flush()}>
              {t('retry')}
            </Button>
          )}
          {remove}
        </Flex>
      )}
      <Modal
        open={Boolean(pending || leaving || confirming)}
        title={t(confirming ? 'confirm' : pending ? 'restore' : 'leave')}
        maskClosable={false}
        closable={!busy}
        keyboard={!busy}
        onCancel={() => (confirming ? setConfirming(false) : pending ? onExit() : onStay())}
        footer={null}
      >
        {pending && (
          <div className={styles.summary}>
            <strong>{pending.fields.name || t('untitled')}</strong>
            <div>
              {t('summary', {
                date: new Date(pending.updatedAt).toLocaleString(locale),
                images: pending.images.length,
                files: pending.files.length,
              })}
            </div>
          </div>
        )}
        {failed && message}
        <Flex className={styles.actions} wrap gap="small" justify="end">
          {confirming ? (
            <>
              <Button disabled={busy} onClick={() => setConfirming(false)}>
                {t('stay')}
              </Button>
              <Button danger type="primary" loading={busy} onClick={discard}>
                {t('discard')}
              </Button>
            </>
          ) : (
            <>
              {!pending && (
                <Button disabled={busy} onClick={onStay}>
                  {t('stay')}
                </Button>
              )}
              {remove}
              {pending ? (
                <Button type="primary" onClick={draft.restore}>
                  {t('resume')}
                </Button>
              ) : (
                <Button type="primary" loading={busy} onClick={blocked ? onExit : saveAndExit}>
                  {t(blocked ? 'exit' : 'saveExit')}
                </Button>
              )}
            </>
          )}
        </Flex>
      </Modal>
    </>
  )
}

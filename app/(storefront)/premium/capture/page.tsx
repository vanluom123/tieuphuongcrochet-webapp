'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import { Button, Result, Spin, Typography } from 'antd'
import { useSession } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import { ROUTE_PATH, USER_ROLES } from '@/app/lib/constants'
import { paymentService } from '@/app/lib/services/paymentService'

import styles from './page.module.scss'

const { Title, Text } = Typography

const LOADING_SPIN = <Spin size="large" className={styles.captureSpin} />

function PremiumCaptureContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const t = useTranslations('Premium')
  const token = searchParams.get('token')
  const [captureStatus, setCaptureStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const { status: sessionStatus, update } = useSession()
  const hasCaptured = useRef(false)

  const effectiveStatus = token ? captureStatus : 'error'

  useEffect(() => {
    if (!token || sessionStatus === 'loading' || hasCaptured.current) {
      return
    }
    hasCaptured.current = true

    const capturePayment = async () => {
      try {
        const response = await paymentService.capturePayment({ orderId: token })
        if (response && response.status === 'SUCCESS') {
          const updatedSession = await update({ role: USER_ROLES.PREMIUM_USER })

          if (updatedSession?.user?.role !== USER_ROLES.PREMIUM_USER) {
            console.warn('Session update did not reflect premium role. Forcing session refresh.')
          }

          router.refresh()
          setCaptureStatus('success')
        } else {
          setCaptureStatus('error')
        }
      } catch (error: unknown) {
        console.error('Error capturing payment:', error)
        setCaptureStatus('error')
      }
    }

    void capturePayment()
  }, [token, sessionStatus, update, router])

  const successExtra = useMemo(
    () => [
      <Button
        key="home"
        type="primary"
        size="large"
        onClick={() => (window.location.href = ROUTE_PATH.HOME)}
        className={styles.captureButton}
      >
        {t('capture.success_button')}
      </Button>,
    ],
    [t],
  )

  const errorExtra = useMemo(
    () => [
      <Button
        key="retry"
        type="primary"
        size="large"
        onClick={() => router.push(ROUTE_PATH.HOME)}
        className={styles.captureButton}
      >
        {t('capture.error_button')}
      </Button>,
    ],
    [router, t],
  )

  return (
    <div className={styles.captureContainer}>
      <div className={styles.captureCard}>
        {effectiveStatus === 'loading' ? (
          <>
            {LOADING_SPIN}
            <Title level={3} className={styles.captureTitle}>
              {t('capture.loading_title')}
            </Title>
            <Text className={styles.captureText}>{t('capture.loading_description')}</Text>
          </>
        ) : effectiveStatus === 'success' ? (
          <Result
            status="success"
            title={<span className={styles.captureResultTitle}>{t('capture.success_title')}</span>}
            subTitle={
              <span className={styles.captureResultSubtitle}>
                {t('capture.success_description')}
              </span>
            }
            extra={successExtra}
          />
        ) : (
          <Result
            status="error"
            title={<span className={styles.captureResultTitle}>{t('capture.error_title')}</span>}
            subTitle={
              <span className={styles.captureResultSubtitle}>{t('capture.error_description')}</span>
            }
            extra={errorExtra}
          />
        )}
      </div>
    </div>
  )
}

export default function PremiumCapturePage() {
  return (
    <Suspense
      fallback={
        <div className={styles.captureContainer}>
          <div className={styles.captureCard}>{LOADING_SPIN}</div>
        </div>
      }
    >
      <PremiumCaptureContent />
    </Suspense>
  )
}

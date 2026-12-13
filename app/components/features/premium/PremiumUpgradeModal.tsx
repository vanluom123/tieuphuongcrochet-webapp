'use client'

import React, { useEffect, useState } from 'react'

import { CheckCircleFilled } from '@ant-design/icons'
import { App, Button, Modal, Space, Spin, Typography } from 'antd'
import { useTranslations } from 'next-intl'

import { paymentService } from '@/app/lib/services/paymentService'

import styles from './PremiumUpgradeModal.module.scss'

const { Title, Text, Paragraph } = Typography

type PlanType = 'MONTHLY' | 'YEARLY'

interface PremiumUpgradeModalProps {
  open: boolean
  onClose: () => void
}

const DEFAULT_PRICES = {
  MONTHLY: 9.99,
  YEARLY: 99.99,
} as const

const MODAL_STYLES = {
  content: {
    background: 'transparent',
    boxShadow: 'none',
    padding: 0,
  },
  body: {
    padding: 0,
  },
} as const

const FEATURE_ICON = <CheckCircleFilled className={styles.featureIcon} />
const SMALL_SPIN = <Spin size="small" />

const PremiumUpgradeModal: React.FC<PremiumUpgradeModalProps> = ({ open, onClose }) => {
  const t = useTranslations('Premium')
  const { message } = App.useApp()
  const [loading, setLoading] = useState(false)
  const [planType, setPlanType] = useState<PlanType>('MONTHLY')
  const [prices, setPrices] = useState<{ MONTHLY: number; YEARLY: number }>(DEFAULT_PRICES)

  useEffect(() => {
    if (!open) return

    let cancelled = false
    const fetchPrices = async () => {
      try {
        const data = await paymentService.getPrices()
        if (!cancelled && data) {
          setPrices(data)
        }
      } catch (error: unknown) {
        console.error('Failed to fetch prices:', error)
      }
    }

    void fetchPrices()
    return () => {
      cancelled = true
    }
  }, [open])

  const discount =
    prices.MONTHLY && prices.YEARLY
      ? Math.round((1 - prices.YEARLY / (prices.MONTHLY * 12)) * 100)
      : 16

  const handlePlanKeyDown = (event: React.KeyboardEvent, nextPlan: PlanType) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setPlanType(nextPlan)
    }
  }

  const handleUpgrade = async () => {
    setLoading(true)
    try {
      const returnUrl = `${window.location.origin}/premium/capture`
      const cancelUrl = `${window.location.origin}`

      const response = await paymentService.createPayment({
        planType,
        returnUrl,
        cancelUrl,
      })

      if (response && response.approveUrl) {
        window.location.href = response.approveUrl
      } else {
        message.error(t('payment_error'))
      }
    } catch (error: unknown) {
      console.error('Payment initiation error:', error)
      message.error(t('payment_error_generic'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      closable={false}
      width={480}
      className={styles.premiumUpgradeModal}
      modalRender={(modal) => <div className={styles.premiumModalContainer}>{modal}</div>}
      styles={MODAL_STYLES}
    >
      <Title level={2} className={styles.premiumModalTitle}>
        {t('title')}
      </Title>

      <Paragraph className={styles.premiumModalDescription}>{t('description')}</Paragraph>

      <Space direction="vertical" size="large" className={styles.premiumModalFeatures}>
        <div className={styles.featureItem}>
          {FEATURE_ICON}
          <div>
            <Text className={styles.featureTitle}>{t('features.ad_free.title')}</Text>
            <Text className={styles.featureDesc}>{t('features.ad_free.description')}</Text>
          </div>
        </div>
        <div className={styles.featureItem}>
          {FEATURE_ICON}
          <div>
            <Text className={styles.featureTitle}>{t('features.exclusive_patterns.title')}</Text>
            <Text className={styles.featureDesc}>
              {t('features.exclusive_patterns.description')}
            </Text>
          </div>
        </div>
        <div className={styles.featureItem}>
          {FEATURE_ICON}
          <div>
            <Text className={styles.featureTitle}>{t('features.priority_support.title')}</Text>
            <Text className={styles.featureDesc}>{t('features.priority_support.description')}</Text>
          </div>
        </div>
      </Space>

      <div className={styles.planSelectionContainer}>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setPlanType('MONTHLY')}
          onKeyDown={(event) => handlePlanKeyDown(event, 'MONTHLY')}
          className={`${styles.planCard} ${planType === 'MONTHLY' ? styles.active : ''}`.trim()}
        >
          <Text className={styles.planCardTitle}>{t('plans.monthly')}</Text>
          <Text className={styles.planCardPrice}>${prices.MONTHLY}</Text>
          <Text className={styles.planCardBilling}>{t('plans.monthly_billing')}</Text>
        </div>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setPlanType('YEARLY')}
          onKeyDown={(event) => handlePlanKeyDown(event, 'YEARLY')}
          className={`${styles.planCard} ${planType === 'YEARLY' ? styles.active : ''}`.trim()}
        >
          {discount > 0 ? (
            <span className={styles.saveBadge}>{t('plans.save', { discount })}</span>
          ) : null}
          <Text className={styles.planCardTitle}>{t('plans.yearly')}</Text>
          <Text className={styles.planCardPrice}>${prices.YEARLY}</Text>
          <Text className={styles.planCardBilling}>{t('plans.yearly_billing')}</Text>
        </div>
      </div>

      <Space direction="vertical" className={styles.premiumModalActions}>
        <Button
          type="primary"
          size="large"
          block
          onClick={handleUpgrade}
          disabled={loading}
          className={styles.upgradeButton}
        >
          {loading ? SMALL_SPIN : t('upgrade_button')}
        </Button>
        <Button
          type="text"
          block
          onClick={onClose}
          disabled={loading}
          className={styles.cancelButton}
        >
          {t('cancel_button')}
        </Button>
      </Space>
    </Modal>
  )
}

export default PremiumUpgradeModal

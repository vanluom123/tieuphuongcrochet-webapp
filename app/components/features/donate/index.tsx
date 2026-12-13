'use client'

import { HeartOutlined } from '@ant-design/icons'
import { Divider, Modal, Space, Typography } from 'antd'
import { useTranslations } from 'next-intl'

import PayPalDonateButton from './PayPalDonateButton'
import QRDonate from './QRDonate'

import styles from './DonateModal.module.scss'

const { Title, Paragraph, Text } = Typography

const MODAL_STYLE = { zIndex: 11 } as const
const TITLE_WRAP_STYLE = { textAlign: 'center' } as const
const HEART_ICON = <HeartOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />
const BODY_STYLE = { padding: '0 10px' } as const
const FULL_WIDTH_STYLE = { width: '100%' } as const
const OR_TEXT_STYLE = { fontSize: 16, color: '#888', display: 'block' } as const
const THANKS_STYLE = {
  textAlign: 'center',
  fontSize: 14,
  fontStyle: 'italic',
  marginTop: 16,
} as const

interface DonateModalProps {
  isOpen: boolean
  onClose: () => void
}

const DonateModal: React.FC<DonateModalProps> = ({ isOpen, onClose }) => {
  const t = useTranslations('DonateModal')

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      footer={null}
      className={styles.donateModal}
      style={MODAL_STYLE}
      title={
        <div style={TITLE_WRAP_STYLE}>
          <Title level={3} className={styles.donateModalTitle}>
            {HEART_ICON}
            {t('title')}
          </Title>
        </div>
      }
    >
      <div style={BODY_STYLE}>
        <p className={styles.donateModalMessage}>{t('message')}</p>
        <div className="donate-modal-content">
          <Space direction="vertical" style={FULL_WIDTH_STYLE}>
            <PayPalDonateButton />
            <Divider type="horizontal">
              <Text style={OR_TEXT_STYLE}>{t('or')}</Text>
            </Divider>
            <QRDonate />
          </Space>
        </div>

        <Paragraph style={THANKS_STYLE}>
          {t('thanks')}❤️
          <br />
          <strong>{t('web_title')}</strong>
        </Paragraph>
      </div>
    </Modal>
  )
}

export default DonateModal

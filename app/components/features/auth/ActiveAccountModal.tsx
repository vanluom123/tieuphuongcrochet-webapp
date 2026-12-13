'use client';

import React, { useState } from 'react';
import { Button, Modal, Typography, Flex } from 'antd';
import { MailOutlined, ReloadOutlined, InfoCircleOutlined, EditOutlined } from '@ant-design/icons';
import { useTranslations } from 'next-intl';
import { resendVerificationEmail } from '@/app/lib/services/registerService';
import { notification } from '@/app/lib/notify'

import styles from './ActiveAccountModal.module.scss'

const { Text } = Typography;

interface ActiveAccountModalProps {
  isOpen: boolean;
  email?: string;
  onClick: () => void;
  onCancel: () => void;
  onEditEmail?: () => void;
}

const ActiveAccountModal: React.FC<ActiveAccountModalProps> = ({
  isOpen,
  email = '',
  onClick,
  onCancel,
  onEditEmail,
}) => {
  const t = useTranslations('Register.ActiveModal');
  const [isResending, setIsResending] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleResend = async () => {
    if (!email) {
      notification.error({
        message: t('resend_error_title'),
        description: t('resend_error_description'),
      });
      return;
    }

    setIsResending(true);
    try {
      const res = await resendVerificationEmail(email);
      if (res.status) {
        notification.success({
          message: t('resend_success_title'),
          description: t('resend_success_description'),
        });
      } else {
        const errorDesc =
          res.statusCode === 429
            ? res.data?.message || t('rate_limit_error')
            : res.data?.message || t('resend_error_description');

        notification.error({
          message: t('resend_error_title'),
          description: errorDesc,
        });
      }
    } catch {
      notification.error({
        message: t('resend_error_title'),
        description: t('resend_error_description'),
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Modal
      className={styles.activeAccountModal}
      title={null}
      open={isOpen}
      onCancel={onCancel}
      footer={
        <Flex vertical gap={10} style={{ width: '100%', marginTop: 8 }}>
          <Button
            className="btn-border"
            type="primary"
            block
            size="large"
            onClick={onClick}
          >
            {t('btn_sign_in') || 'Sign In'}
          </Button>
        </Flex>
      }
    >
      <div className={styles.modalIconHeader}>
        <div className={styles.iconWrapper}>
          <MailOutlined />
        </div>
      </div>

      <h3 style={{ textAlign: 'center', marginBottom: 12, fontSize: 20 }}>
        {t('title') || 'Activate Your Account'}
      </h3>

      <p style={{ textAlign: 'center', color: '#595959', marginBottom: 14 }}>
        {t('description')}
      </p>

      {email && (
        <div className={styles.registeredEmailCard}>
          <div className={styles.emailInfo} title={email}>
            <MailOutlined className={styles.mailIcon} />
            <Text ellipsis style={{ maxWidth: 220 }}>
              {email}
            </Text>
          </div>
          {onEditEmail && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={onEditEmail}
              style={{ padding: 0 }}
            >
              {t('btn_edit_email')}
            </Button>
          )}
        </div>
      )}

      <div className={styles.spamNote}>
        <InfoCircleOutlined style={{ color: '#faad14' }} />
        <span>{t('spam_note')}</span>
      </div>

      <div className={styles.resendSection}>
        <Flex vertical gap={8} align="center">
          <Button
            block
            className="btn-border"
            type="default"
            icon={<ReloadOutlined spin={isResending} />}
            loading={isResending}
            disabled={isResending}
            onClick={handleResend}
          >
            {t('btn_resend')}
          </Button>
        </Flex>
      </div>
    </Modal>
  );
};

export default ActiveAccountModal;

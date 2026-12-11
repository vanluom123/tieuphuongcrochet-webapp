'use client'

import React, { useEffect, useState } from 'react'

import { LeftOutlined, MailOutlined, ReloadOutlined } from '@ant-design/icons'
import { Button, Flex, Form, Input, Spin } from 'antd'
import { useTranslations } from 'next-intl'

import { REGEX } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { resendVerificationEmail } from '@/app/lib/services/registerService'

import AuthTextLink from '../primitives/AuthTextLink'

import styles from './AuthForm.module.scss'

const MAIL_ICON = <MailOutlined className="site-form-item-icon" />
const LEFT_ICON = <LeftOutlined style={{ fontSize: 12 }} />
const BACK_ROW_STYLE = { width: '100%', marginTop: 16 } as const

interface ResendVerificationFormProps {
  initialEmail?: string
  onBackToLogin: () => void
  onNavigateRegister: () => void
}

const ResendVerificationForm: React.FC<ResendVerificationFormProps> = ({
  initialEmail,
  onBackToLogin,
  onNavigateRegister,
}) => {
  const [form] = Form.useForm()
  const t = useTranslations('ResendVerification')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (initialEmail) {
      form.setFieldsValue({ email: initialEmail })
    }
  }, [initialEmail, form])

  const onFinish = async (values: { email: string }) => {
    setIsLoading(true)
    try {
      const res = await resendVerificationEmail(values.email)
      if (res.status) {
        notification.success({
          message: t('success_title'),
          description: t('success_description'),
        })
      } else {
        const errorDesc =
          res.statusCode === 429
            ? res.data?.message || t('rate_limit_error')
            : res.data?.message || t('error_description')

        notification.error({
          message: t('error_title'),
          description: errorDesc,
        })
      }
    } catch {
      notification.error({
        message: t('error_title'),
        description: t('error_description'),
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Spin spinning={isLoading} tip="Loading...">
      <div className={styles.authForm}>
        <p className={styles.authFormInstruction}>{t('instruction')}</p>
        <Form
          form={form}
          name="resend_verification"
          className="login-form layout-wrap"
          onFinish={onFinish}
          disabled={isLoading}
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: t('error_msg_required_email') },
              {
                pattern: REGEX.EMAIL,
                message: t('error_msg_incorrect_email'),
              },
            ]}
          >
            <Input
              maxLength={100}
              placeholder={t('input_email')}
              prefix={MAIL_ICON}
              autoComplete="email"
            />
          </Form.Item>
          <Form.Item className="actions">
            <Button
              block
              type="primary"
              loading={isLoading}
              htmlType="submit"
              className="login-form-button btn-border"
              disabled={isLoading}
              icon={<ReloadOutlined spin={isLoading} />}
            >
              {t('btn_submit')}
            </Button>
            <Flex
              justify="space-between"
              align="center"
              style={BACK_ROW_STYLE}
              className="auth-form-back-row"
            >
              <AuthTextLink onClick={onBackToLogin}>
                {LEFT_ICON} {t('back_to_login')}
              </AuthTextLink>
              <AuthTextLink onClick={onNavigateRegister}>{t('back_to_register')}</AuthTextLink>
            </Flex>
          </Form.Item>
        </Form>
      </div>
    </Spin>
  )
}

export default ResendVerificationForm

'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

import { GoogleOutlined, LockOutlined, MailOutlined, ReloadOutlined } from '@ant-design/icons'
import { Alert, Button, Checkbox, Divider, Flex, Form, Input, Spin } from 'antd'
import { signIn } from 'next-auth/react'
import { useTranslations } from 'next-intl'

import { REGEX } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { resendVerificationEmail } from '@/app/lib/services/registerService'

import AuthTextLink from '../primitives/AuthTextLink'

import type { User } from '@/app/lib/types'

import styles from './AuthForm.module.scss'

const SAVED_EMAIL_KEY = 'saved_login_email'
const MAIL_ICON = <MailOutlined className="site-form-item-icon" />
const LOCK_ICON = <LockOutlined className="site-form-item-icon" />
const GOOGLE_ICON = <GoogleOutlined />
const ALERT_STYLE = { marginBottom: 20 } as const
const ALERT_BODY_STYLE = { marginTop: 8 } as const
const ALERT_DESC_STYLE = { margin: '0 0 10px 0' } as const
const FULL_WIDTH_STYLE = { width: '100%' } as const

let cachedSavedEmail: string | null | undefined = undefined

function readSavedEmail(): string | null {
  if (typeof window === 'undefined') return null
  if (cachedSavedEmail !== undefined) return cachedSavedEmail
  try {
    cachedSavedEmail = window.localStorage.getItem(SAVED_EMAIL_KEY)
    return cachedSavedEmail
  } catch {
    cachedSavedEmail = null
    return null
  }
}

function writeSavedEmail(email: string): void {
  cachedSavedEmail = email
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(SAVED_EMAIL_KEY, email)
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

function clearSavedEmail(): void {
  cachedSavedEmail = null
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(SAVED_EMAIL_KEY)
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

interface LoginFormProps {
  onNavigate: (view: 'register' | 'forgot') => void
  onLoginSuccess: () => void | Promise<void>
}

const LoginForm: React.FC<LoginFormProps> = ({ onNavigate, onLoginSuccess }) => {
  const [form] = Form.useForm()
  const t = useTranslations('Login')

  const [isLoading, setIsLoading] = useState(false)
  const [unverifiedEmail, setUnverifiedEmail] = useState('')
  const [isResending, setIsResending] = useState(false)

  useEffect(() => {
    const savedEmail = readSavedEmail()
    if (savedEmail) {
      form.setFieldsValue({ email: savedEmail, rememberMe: true })
    }
  }, [form])

  const onFinish = async (values: User & { rememberMe?: boolean }) => {
    setIsLoading(true)
    try {
      const rememberMe = Boolean(values.rememberMe)
      const result = await signIn('credentials', {
        email: values.email,
        password: values.password,
        rememberMe: String(rememberMe),
        redirect: false,
      })

      if (result?.error === 'EMAIL_NOT_VERIFIED' || result?.error?.includes('not verified')) {
        setUnverifiedEmail(values.email)
        notification.warning({
          message: t('unverified_account_alert'),
          description: t('unverified_account_desc'),
        })
      } else if (result?.error) {
        const description = result.status === 401 ? t('error_login_401_description') : result.error
        notification.error({ message: t('error_login_title'), description })
      } else if (result?.ok) {
        if (rememberMe) {
          writeSavedEmail(values.email)
        } else {
          clearSavedEmail()
        }
        await onLoginSuccess()
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        notification.error({ message: t('error_login_title'), description: error.message })
      } else {
        notification.error({
          message: t('error_login_title'),
          description: t('error_login_unknown_error'),
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendFromLogin = async () => {
    if (!unverifiedEmail) return
    setIsResending(true)
    try {
      const res = await resendVerificationEmail(unverifiedEmail)
      if (res.status) {
        notification.success({
          message: t('btn_resend_verification'),
          description: t('unverified_account_desc'),
        })
      } else {
        const description =
          res.statusCode === 429
            ? res.data?.message || t('rate_limit_error')
            : res.data?.message || t('error_login_unknown_error')
        notification.error({
          message: t('error_login_title'),
          description,
        })
      }
    } catch {
      notification.error({
        message: t('error_login_title'),
        description: t('error_login_unknown_error'),
      })
    } finally {
      setIsResending(false)
    }
  }

  return (
    <Spin spinning={isLoading} tip="Loading...">
      <div className={styles.authForm}>
        {unverifiedEmail ? (
          <Alert
            type="warning"
            showIcon
            closable
            onClose={() => setUnverifiedEmail('')}
            message={t('unverified_account_alert')}
            description={
              <div style={ALERT_BODY_STYLE}>
                <p style={ALERT_DESC_STYLE}>{t('unverified_account_desc')}</p>
                <Button
                  size="small"
                  type="primary"
                  className="btn-border"
                  icon={<ReloadOutlined spin={isResending} />}
                  loading={isResending}
                  disabled={isResending}
                  onClick={handleResendFromLogin}
                >
                  {t('btn_resend_verification')}
                </Button>
              </div>
            }
            style={ALERT_STYLE}
          />
        ) : null}
        <Form
          form={form}
          name="normal_login"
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
              autoComplete="email"
              prefix={MAIL_ICON}
            />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[
              { required: true, message: t('error_msg_required_password') },
              {
                pattern: REGEX.PASSWORD,
                message: t('error_msg_incorrect_password'),
              },
            ]}
          >
            <Input.Password
              autoComplete="current-password"
              prefix={LOCK_ICON}
              placeholder={t('input_password')}
            />
          </Form.Item>
          <Form.Item>
            <Flex justify="space-between" align="center" style={FULL_WIDTH_STYLE}>
              <Form.Item name="rememberMe" valuePropName="checked" noStyle>
                <Checkbox>{t('remember_me')}</Checkbox>
              </Form.Item>
              <AuthTextLink className="login-form-forgot" onClick={() => onNavigate('forgot')}>
                {t('forgot_password')}
              </AuthTextLink>
            </Flex>
          </Form.Item>
          <Form.Item className="actions">
            <Button
              block
              type="primary"
              loading={isLoading}
              htmlType="submit"
              className="login-form-button btn-border"
              disabled={isLoading}
            >
              {t('btn_login')}
            </Button>
            <p className={styles.authFormSwitch}>
              <span>{t('text_Or')}&nbsp;</span>
              <AuthTextLink onClick={() => onNavigate('register')}>
                {t('btn_register')}
              </AuthTextLink>
            </p>
          </Form.Item>
        </Form>

        <Divider>{t('text_Or')}</Divider>
        <Link
          href={`${process.env.NEXT_PUBLIC_API_URL}/oauth2/authorize/google?redirect_uri=${process.env.NEXT_PUBLIC_URL}/oauth2/redirect`}
          className="google-login-button"
        >
          <Button
            block
            icon={GOOGLE_ICON}
            size="large"
            className="btn-border"
            variant="outlined"
            color="primary"
          >
            {t('btn_google_login')}
          </Button>
        </Link>
      </div>
    </Spin>
  )
}

export default LoginForm

'use client'

import React, { useCallback, useState } from 'react'
import dynamic from 'next/dynamic'

import { Button, Form, Input, Spin } from 'antd'
import { useTranslations } from 'next-intl'

import { REGEX } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { registerService } from '@/app/lib/services/registerService'

import AuthTextLink from '../primitives/AuthTextLink'

import type { User } from '@/app/lib/types'

import styles from './AuthForm.module.scss'

const ActiveAccountModal = dynamic(() => import('../ActiveAccountModal'), { ssr: false })

const REQUIRED_MARK_STYLE = { color: '#ff4d4f' } as const

interface RegisterFormProps {
  onNavigateLogin: () => void
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onNavigateLogin }) => {
  const [formState, setFormState] = useState({
    isDisable: false,
    isModalVisible: false,
    isLoading: false,
  })
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [form] = Form.useForm()
  const t = useTranslations('Register')

  const onSubmitRegister = async (values: User) => {
    setFormState((prev) => ({ ...prev, isDisable: true, isLoading: true }))
    setRegisteredEmail(values.email)
    const res = await registerService(values)
    if (res?.status) {
      setFormState((prev) => ({
        ...prev,
        isModalVisible: true,
        isLoading: false,
        isDisable: false,
      }))
    } else {
      const hasStatusCodeKey = res?.statusCode === 400 || res?.statusCode === 500
      const description =
        res?.data?.message ||
        (hasStatusCodeKey ? t(`error_register_${res.statusCode}`) : t('error_register_default'))
      notification.error({
        message: t('error_register_title'),
        description,
      })
      setFormState((prev) => ({ ...prev, isDisable: false, isLoading: false }))
    }
  }

  const handleCloseActiveModal = useCallback(() => {
    setFormState((prev) => ({ ...prev, isModalVisible: false }))
  }, [])

  const onSignIn = useCallback(() => {
    setFormState((prev) => ({ ...prev, isModalVisible: false }))
    form.resetFields()
    onNavigateLogin()
  }, [form, onNavigateLogin])

  return (
    <>
      <Spin spinning={formState.isLoading}>
        <div className={`${styles.authForm} ${styles.authFormRegister}`}>
          <p className={styles.authFormSwitch}>
            {t('account_exist')}{' '}
            <AuthTextLink onClick={onNavigateLogin}>{t('btn_sign_in')}</AuthTextLink>
          </p>
          <Form
            form={form}
            name="register"
            layout="vertical"
            autoComplete="off"
            onFinish={onSubmitRegister}
          >
            <Form.Item
              label={t('input_fullname')}
              name="name"
              rules={[{ required: true, message: t('error_msg_required_fullname') }]}
            >
              <Input maxLength={100} placeholder={t('input_fullname')} />
            </Form.Item>
            <Form.Item
              name="email"
              label={t('input_email')}
              rules={[
                { required: true, message: t('error_msg_required_email') },
                {
                  pattern: REGEX.EMAIL,
                  message: t('error_msg_incorrect_email'),
                },
              ]}
            >
              <Input maxLength={100} placeholder={t('input_email')} />
            </Form.Item>
            <Form.Item
              name="password"
              label={t('input_password')}
              rules={[
                { required: true, message: t('error_msg_required_password') },
                {
                  pattern: REGEX.PASSWORD,
                  message: t('error_msg_incorrect_password'),
                },
              ]}
            >
              <Input.Password placeholder={t('input_password')} autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              name="rePassword"
              label={t('input_confirm_password')}
              rules={[
                { required: true, message: t('error_msg_required_confirm_password') },
                {
                  validator: async (_, value) => {
                    if (!value || form.getFieldValue('password') === value) {
                      return Promise.resolve()
                    }
                    throw new Error(t('error_msg_not_match_confirm_password'))
                  },
                },
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <div className={styles.note}>
              <p>
                <strong>{t('note_title')}:</strong>
              </p>
              <div>
                <p>
                  - <span style={REQUIRED_MARK_STYLE}>(*)</span>: {t('note_content_1')}
                </p>
                <p>- {t('note_content_2')}</p>
              </div>
            </div>
            <Button
              className="btn-border"
              type="primary"
              htmlType="submit"
              block
              disabled={formState.isDisable}
            >
              {t('btn_register')}
            </Button>
          </Form>
        </div>
      </Spin>
      {formState.isModalVisible ? (
        <ActiveAccountModal
          isOpen={formState.isModalVisible}
          email={registeredEmail}
          onClick={onSignIn}
          onCancel={handleCloseActiveModal}
          onEditEmail={handleCloseActiveModal}
        />
      ) : null}
    </>
  )
}

export default RegisterForm

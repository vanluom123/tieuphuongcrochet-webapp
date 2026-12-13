'use client'

import { useState } from 'react'

import { Button, Form, Input } from 'antd'
import { useTranslations } from 'next-intl'

import { REGEX } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { changeUserPassword } from '@/app/lib/services/profileService'

import styles from './ProfileShared.module.scss'

interface ChangePasswordFormValues {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: unknown }).response
    if (typeof response === 'object' && response !== null && 'data' in response) {
      const data = (response as { data?: unknown }).data
      if (typeof data === 'object' && data !== null && 'message' in data) {
        const message = (data as { message?: unknown }).message
        if (typeof message === 'string' && message.length > 0) {
          return message
        }
      }
    }
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}

const ChangePassword = () => {
  const t = useTranslations('Profile')
  const [form] = Form.useForm<ChangePasswordFormValues>()
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: ChangePasswordFormValues) => {
    setLoading(true)
    try {
      const res = await changeUserPassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      })

      if (res.success) {
        notification.success({
          message: t('change_password.success_msg'),
        })
        form.resetFields()
      } else {
        notification.error({
          message: res.message || t('change_password.error_msg'),
        })
      }
    } catch (error: unknown) {
      console.error('Error changing password:', error)
      notification.error({
        message: getApiErrorMessage(error, t('change_password.error_msg')),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.userInfoTab}>
      <Form form={form} layout="vertical" onFinish={onFinish} style={{ maxWidth: 600 }}>
        <Form.Item
          name="oldPassword"
          label={t('change_password.old_password')}
          rules={[{ required: true, message: t('change_password.old_password_required') }]}
        >
          <Input.Password />
        </Form.Item>

        <Form.Item
          name="newPassword"
          label={t('change_password.new_password')}
          rules={[
            { required: true, message: t('change_password.new_password_required') },
            {
              pattern: REGEX.PASSWORD,
              message: t('change_password.password_pattern_msg'),
            },
          ]}
        >
          <Input.Password />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label={t('change_password.confirm_password')}
          dependencies={['newPassword']}
          rules={[
            { required: true, message: t('change_password.confirm_password_required') },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve()
                }
                return Promise.reject(new Error(t('change_password.passwords_do_not_match')))
              },
            }),
          ]}
        >
          <Input.Password />
        </Form.Item>

        <Button className="btn-border" type="primary" htmlType="submit" loading={loading}>
          {t('change_password.submit')}
        </Button>
      </Form>
    </div>
  )
}

export default ChangePassword

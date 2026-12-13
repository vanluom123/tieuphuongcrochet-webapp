'use client'

import { useCallback, useEffect, useRef, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { LeftOutlined, LockOutlined } from '@ant-design/icons'
import { Button, Col, Flex, Form, Input, Row, Spin } from 'antd'
import { useTranslations } from 'next-intl'

import { REGEX, ROUTE_PATH } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { resetPassword } from '@/app/lib/services/registerService'
import logo from '@/public/logo.png'

import styles from './ResetPassword.module.scss'

const REDIRECT_DELAY_MS = 2000
const ACTIONS_ROW_GUTTER: [number, number] = [10, 20]
const LOCK_ICON = <LockOutlined className="site-form-item-icon" />
const BACK_ICON = <LeftOutlined className={styles.backLinkIcon} />
const LOGO_SECTION = (
  <Flex justify="center" className={styles.logo}>
    <Link href={ROUTE_PATH.HOME}>
      <Image priority src={logo} alt="Tiệm len Tiểu Phương" width={150} height={150} />
    </Link>
  </Flex>
)

interface ResetPasswordProps {
  readonly token: string
}

interface ResetPasswordFormValues {
  newPassword: string
  confirmPassword: string
}

const ResetPassword = ({ token }: ResetPasswordProps) => {
  const [form] = Form.useForm<ResetPasswordFormValues>()
  const router = useRouter()
  const t = useTranslations('ResetPassword')
  const [isPending, startTransition] = useTransition()
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current)
      }
    }
  }, [])

  const handleFinish = useCallback(
    (values: ResetPasswordFormValues) => {
      if (!token) {
        notification.error({
          message: t('error_title'),
          description: t('token_missing'),
        })
        return
      }

      startTransition(async () => {
        try {
          const res = await resetPassword(token, values.newPassword)
          if (res.status) {
            notification.success({
              message: t('success_title'),
              description: t('success_description'),
            })
            redirectTimerRef.current = setTimeout(() => {
              router.push(ROUTE_PATH.LOGIN)
            }, REDIRECT_DELAY_MS)
          } else {
            notification.error({
              message: t('error_title'),
              description: res.data?.message || t('error_description'),
            })
          }
        } catch (error: unknown) {
          notification.error({
            message: t('error_title'),
            description: error instanceof Error ? error.message : t('error_description'),
          })
        }
      })
    },
    [token, t, router],
  )

  return (
    <div className={`auth-page ${styles.loginPage}`}>
      {LOGO_SECTION}
      <Flex className={styles.headerTitle} justify="center">
        <h3 className={styles.title}>{t('title')}</h3>
      </Flex>
      <Spin spinning={isPending} tip="Loading...">
        <Row>
          <Col xs={20} sm={18} md={10}>
            <Form
              form={form}
              name="reset_password"
              className="login-form layout-wrap"
              onFinish={handleFinish}
              disabled={isPending}
            >
              {!token ? <p className={styles.errorText}>{t('token_invalid_or_missing')}</p> : null}
              <Form.Item
                name="newPassword"
                rules={[
                  {
                    required: true,
                    message: t('error_msg_required_password'),
                  },
                  {
                    pattern: REGEX.PASSWORD,
                    message: t('password_pattern_msg'),
                  },
                ]}
              >
                <Input.Password placeholder={t('input_new_password')} prefix={LOCK_ICON} />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                dependencies={['newPassword']}
                rules={[
                  {
                    required: true,
                    message: t('error_msg_required_confirm_password'),
                  },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve()
                      }
                      return Promise.reject(new Error(t('passwords_do_not_match')))
                    },
                  }),
                ]}
              >
                <Input.Password placeholder={t('input_confirm_password')} prefix={LOCK_ICON} />
              </Form.Item>

              <Form.Item className="actions">
                <Row gutter={ACTIONS_ROW_GUTTER} align="middle">
                  <Col xs={24}>
                    <Button
                      block
                      type="primary"
                      loading={isPending}
                      htmlType="submit"
                      className="login-form-button btn-border"
                      disabled={isPending || !token}
                    >
                      {t('btn_submit')}
                    </Button>
                  </Col>
                  <Col xs={24} className={styles.backLinkCol}>
                    <Link href={ROUTE_PATH.LOGIN} className={styles.backLink}>
                      {BACK_ICON} {t('back_to_login')}
                    </Link>
                  </Col>
                </Row>
              </Form.Item>
            </Form>
          </Col>
        </Row>
      </Spin>
    </div>
  )
}

export default ResetPassword

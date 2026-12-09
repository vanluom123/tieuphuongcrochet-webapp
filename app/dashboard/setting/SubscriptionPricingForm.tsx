'use client'

import React, { useEffect, useState } from 'react'
import { Button, Col, Form, Input, Row, Space, Spin } from 'antd'

import { notification } from '@/app/lib/notify'
import { fetchSettings, updateSetting } from '@/app/lib/services/settingService'

import styles from './SettingPage.module.scss'

const SubscriptionPricingForm: React.FC = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    const loadSettings = async () => {
      setLoading(true)
      try {
        const settings = await fetchSettings()
        if (cancelled) return
        const monthly = settings?.find((s) => s.key === 'PAYMENT_MONTHLY_PRICE')?.value || '9.99'
        const yearly = settings?.find((s) => s.key === 'PAYMENT_YEARLY_PRICE')?.value || '99.99'
        form.setFieldsValue({
          PAYMENT_MONTHLY_PRICE: monthly,
          PAYMENT_YEARLY_PRICE: yearly,
        })
      } catch (error: unknown) {
        console.error('Failed to fetch settings:', error)
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }
    loadSettings()
    return () => {
      cancelled = true
    }
  }, [form])

  const onFinish = async (values: {
    PAYMENT_MONTHLY_PRICE: string | number
    PAYMENT_YEARLY_PRICE: string | number
  }) => {
    setSubmitting(true)
    try {
      const results = await Promise.all([
        updateSetting({
          key: 'PAYMENT_MONTHLY_PRICE',
          value: values.PAYMENT_MONTHLY_PRICE.toString(),
        }),
        updateSetting({
          key: 'PAYMENT_YEARLY_PRICE',
          value: values.PAYMENT_YEARLY_PRICE.toString(),
        }),
      ])
      results.forEach((res) => {
        if (res.success) {
          notification.success({
            message: 'Success',
            description: 'Update setting successfully',
          })
        } else {
          notification.error({
            message: 'Failed',
            description: 'An error occurred while updating the setting',
          })
        }
      })
    } catch (error: unknown) {
      console.error('Failed to update settings:', error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" className={styles.pricingForm} onFinish={onFinish}>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item label="Giá hàng tháng" required>
              <Space.Compact block>
                <Form.Item
                  name="PAYMENT_MONTHLY_PRICE"
                  noStyle
                  rules={[{ required: true, message: 'Vui lòng nhập giá hàng tháng' }]}
                >
                  <Input type="number" step="0.01" placeholder="9.99" />
                </Form.Item>
                <Space.Addon>USD</Space.Addon>
              </Space.Compact>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Giá hàng năm" required>
              <Space.Compact block>
                <Form.Item
                  name="PAYMENT_YEARLY_PRICE"
                  noStyle
                  rules={[{ required: true, message: 'Vui lòng nhập giá hàng năm' }]}
                >
                  <Input type="number" step="0.01" placeholder="99.99" />
                </Form.Item>
                <Space.Addon>USD</Space.Addon>
              </Space.Compact>
            </Form.Item>
          </Col>
        </Row>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={submitting}>
            Lưu cấu hình giá
          </Button>
        </Form.Item>
      </Form>
    </Spin>
  )
}

export default SubscriptionPricingForm

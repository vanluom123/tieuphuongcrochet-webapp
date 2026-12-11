'use client'

import { useCallback, useEffect, useState } from 'react'
import { Button, Col, Form, Input, Row, Space, Spin } from 'antd'

import { notification } from '@/app/lib/notify'
import { fetchSettings, updateSetting } from '@/app/lib/services/settingService'

import styles from './SettingPage.module.scss'

const MONTHLY_PRICE_RULES = [{ required: true, message: 'Vui lòng nhập giá hàng tháng' }]
const YEARLY_PRICE_RULES = [{ required: true, message: 'Vui lòng nhập giá hàng năm' }]
const USD_ADDON = <Space.Addon>USD</Space.Addon>

interface PricingFormValues {
  PAYMENT_MONTHLY_PRICE: string | number
  PAYMENT_YEARLY_PRICE: string | number
}

const SubscriptionPricingForm = () => {
  const [form] = Form.useForm<PricingFormValues>()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false
    const loadSettings = async () => {
      try {
        const settings = await fetchSettings()
        if (cancelled) return
        let monthly = '9.99'
        let yearly = '99.99'
        if (settings) {
          for (const setting of settings) {
            if (setting.key === 'PAYMENT_MONTHLY_PRICE' && setting.value) {
              monthly = setting.value
            } else if (setting.key === 'PAYMENT_YEARLY_PRICE' && setting.value) {
              yearly = setting.value
            }
          }
        }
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
    void loadSettings()
    return () => {
      cancelled = true
    }
  }, [form])

  const onFinish = useCallback(async (values: PricingFormValues) => {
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
  }, [])

  return (
    <Spin spinning={loading}>
      <Form form={form} layout="vertical" className={styles.pricingForm} onFinish={onFinish}>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item label="Giá hàng tháng" required>
              <Space.Compact block>
                <Form.Item name="PAYMENT_MONTHLY_PRICE" noStyle rules={MONTHLY_PRICE_RULES}>
                  <Input type="number" step="0.01" placeholder="9.99" />
                </Form.Item>
                {USD_ADDON}
              </Space.Compact>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Giá hàng năm" required>
              <Space.Compact block>
                <Form.Item name="PAYMENT_YEARLY_PRICE" noStyle rules={YEARLY_PRICE_RULES}>
                  <Input type="number" step="0.01" placeholder="99.99" />
                </Form.Item>
                {USD_ADDON}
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

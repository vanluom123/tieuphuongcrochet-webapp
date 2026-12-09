'use client'

import React from 'react'

import { App, Button, Col, Divider, Form, Input, Row, Space } from 'antd'
import emailjs from '@emailjs/browser'
import { useTranslations } from 'next-intl'

import SocialBox from '@/app/components/features/social/SocialLinksBox'
import StructuredData, {
  createContactPageSchema,
} from '@/app/components/ui/structured-data/StructuredData'
import { REGEX, SOCIALS } from '@/app/lib/constants'

import styles from './Contact.module.scss'

interface ContactFormValues {
  name: string
  email: string
  subject: string
  content: string
}

const SERVICE_ID = 'service_7v8jlqr'
const TEMPLATE_ID = 'template_usd1qy4'
const PUBLIC_KEY = 'FUxGmh_olTTCGh57P'

const Contact = () => {
  const [form] = Form.useForm<ContactFormValues>()
  const { notification } = App.useApp()
  const t = useTranslations('Contact')

  const onSendEmail = (value: ContactFormValues) => {
    const templateParams = {
      from_name: value.name,
      from_email: value.email,
      message: value.content,
      subject: value.subject.toUpperCase(),
    }

    emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY).then(
      () => {
        notification.success({
          message: t('Form.success'),
          description: t('Form.success'),
        })
        form.resetFields()
      },
      () => {
        notification.error({
          message: t('Form.error'),
          description: t('Form.error'),
        })
      },
    )
  }

  const contactSchema = createContactPageSchema({
    title: t('title'),
    description: t('description'),
    phone: '0969545937',
    email: 'thamphuong.crochet@gmail.com',
  })

  return (
    <>
      <StructuredData data={contactSchema} />
      <Space direction="vertical" size={40} style={{ width: '100%' }}>
        <Row gutter={30} className={`scroll-animate ${styles.contactPage}`}>
          <Col xs={24} md={12} className="animation-wrap">
            <h1 className={`${styles.contentTitle} content-title`}>{t('title')}</h1>
            <p className={styles.contentText}>{t('description')}</p>
          </Col>
          <Col xs={24} md={12}>
            <h2 className="align-center">{t('Form.title')}</h2>
            <Form
              className={styles.formContact}
              name="contactForm"
              form={form}
              onFinish={onSendEmail}
            >
              <Form.Item
                name="name"
                rules={[
                  {
                    required: true,
                    message: t('Form.input_name'),
                  },
                ]}
              >
                <Input placeholder="Name" />
              </Form.Item>
              <Form.Item
                name="email"
                rules={[
                  {
                    required: true,
                    message: t('Form.input_email'),
                  },
                  {
                    pattern: new RegExp(REGEX.EMAIL),
                    message: t('Form.error_msg_incorrect_email'),
                  },
                ]}
              >
                <Input placeholder="Email" />
              </Form.Item>
              <Form.Item
                name="subject"
                rules={[
                  {
                    required: true,
                    message: t('Form.input_title'),
                  },
                ]}
              >
                <Input placeholder="Subject" />
              </Form.Item>
              <Form.Item
                name="content"
                rules={[
                  {
                    required: true,
                    message: t('Form.input_content'),
                  },
                ]}
              >
                <Input.TextArea rows={4} placeholder="Messages" />
              </Form.Item>
              <div className="align-center">
                <Button className="btn-border" type="primary" htmlType="submit">
                  {t('Form.btn_send')}
                </Button>
              </div>
            </Form>
          </Col>
        </Row>
        <Divider>
          <h1 className="align-center">{t('Form.via')}</h1>
        </Divider>
        <Row
          className="justify-center"
          gutter={[
            { xs: 36, md: 16, lg: 48 },
            { xs: 36, md: 16, lg: 48 },
          ]}
        >
          {(SOCIALS || []).map(({ social, src, url, ...rest }, index) => (
            <Col key={`social_${index}`} xs={12} md={6}>
              <SocialBox social={social} src={src} url={url} {...rest} />
            </Col>
          ))}
        </Row>
      </Space>
    </>
  )
}

export default Contact

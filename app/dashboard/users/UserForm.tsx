'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Col, Flex, Form, Input, Row, Spin, TreeSelect } from 'antd'

import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchUserDetail, updateUser } from '@/app/lib/services/userService'

import type { User } from '@/app/lib/types'

const { Item } = Form

const ROLE_TREE_DATA: { title: string; value: string }[] = [
  { title: 'Admin', value: 'ADMIN' },
  { title: 'User', value: 'USER' },
]
const NAME_RULES = [{ required: true, message: 'Please enter name' }]
const ROLE_RULES = [{ required: true, message: 'Please enter the role' }]

interface UserFormProps {
  params?: {
    id: string
  }
}

const UserForm = ({ params }: UserFormProps) => {
  const [form] = Form.useForm<User>()
  const router = useRouter()
  const entityId = params?.id
  const [loading, setLoading] = useState(Boolean(entityId))
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!entityId) return
    let cancelled = false
    fetchUserDetail(entityId)
      .then((user) => {
        if (cancelled) return
        if (user && user.email) {
          form.setFieldsValue(structuredClone(user))
        }
        setLoading(false)
      })
      .catch((error: unknown) => {
        console.error('Error fetching user detail:', error)
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [entityId, form])

  const onSubmitForm = useCallback(
    async (values: User) => {
      if (!entityId) return
      setIsSubmitting(true)
      try {
        const sendData: User = {
          ...values,
          id: entityId,
        }
        await updateUser(entityId, sendData)
        form.resetFields()
        router.push(ROUTE_PATH.DASHBOARD_USERS)
      } finally {
        setIsSubmitting(false)
      }
    },
    [entityId, form, router],
  )

  const onCancel = useCallback(() => {
    form.resetFields()
    router.back()
  }, [form, router])

  const isBusy = loading || isSubmitting

  return (
    <Spin spinning={isBusy} tip="Loading...">
      <Flex justify="center">
        <h1>{entityId ? 'Update the user' : 'Create a new user'}</h1>
      </Flex>
      <Form
        layout="vertical"
        name="CUserForm"
        form={form}
        onFinish={onSubmitForm}
        className="form-wrap"
      >
        <Row gutter={48}>
          <Col xs={20} md={12}>
            <Item name="name" label="Name:" rules={NAME_RULES}>
              <Input placeholder="Enter name" />
            </Item>
          </Col>
          <Col xs={20} md={12}>
            <Row gutter={24}>
              <Col span={12}>
                <Item name="role" label="Role:" rules={ROLE_RULES}>
                  <TreeSelect placeholder="Select a role" treeData={ROLE_TREE_DATA} />
                </Item>
              </Col>
            </Row>
          </Col>
        </Row>
        <Flex justify="center" gap={24}>
          <Button className="btn-form" type="primary" htmlType="submit" disabled={isBusy}>
            Submit
          </Button>
          <Button className="btn-form" onClick={onCancel} disabled={isBusy}>
            Cancel
          </Button>
        </Flex>
      </Form>
    </Spin>
  )
}

export default UserForm

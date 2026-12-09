'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Col, Flex, Form, Input, Row, Spin, TreeSelect } from 'antd'

import { ROUTE_PATH } from '@/app/lib/constants'
import { fetchUserDetail, updateUser } from '@/app/lib/services/userService'

import type { User } from '@/app/lib/types'

interface UserFormProps {
  params?: {
    id: string
  }
}

const ROLE_TREE_DATA = [
  { title: 'Admin', value: 'ADMIN' },
  { title: 'User', value: 'USER' },
] as const

const UserForm = ({ params }: UserFormProps) => {
  const [form] = Form.useForm<User>()
  const { Item } = Form
  const router = useRouter()
  const entityId = params?.id
  const [loading, setLoading] = useState(Boolean(entityId))

  useEffect(() => {
    if (!entityId) return
    let cancelled = false
    fetchUserDetail(entityId)
      .then((user) => {
        if (cancelled) return
        if (user && user.email) {
          form.setFieldsValue(structuredClone(user))
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [entityId, form])

  const onSubmitForm = (values: User) => {
    if (!entityId) return
    const sendData: User = {
      ...values,
      id: entityId,
    }
    updateUser(entityId, sendData).then(() => {
      form.resetFields()
      router.push(ROUTE_PATH.DASHBOARD_USERS)
    })
  }

  const onCancel = () => {
    form.resetFields()
    router.back()
  }

  return (
    <Spin spinning={loading} tip="Loading...">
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
            <Item
              name="name"
              label="Name:"
              rules={[{ required: true, message: 'Please enter name' }]}
            >
              <Input placeholder="Enter name" />
            </Item>
          </Col>
          <Col xs={20} md={12}>
            <Row gutter={24}>
              <Col span={12}>
                <Item
                  name="role"
                  label="Role:"
                  rules={[{ required: true, message: 'Please enter the role' }]}
                >
                  <TreeSelect placeholder="Select a role" treeData={[...ROLE_TREE_DATA]} />
                </Item>
              </Col>
            </Row>
          </Col>
        </Row>
        <Flex justify="center" gap={24}>
          <Button className="btn-form" type="primary" htmlType="submit">
            Submit
          </Button>
          <Button className="btn-form" onClick={onCancel}>
            Cancel
          </Button>
        </Flex>
      </Form>
    </Spin>
  )
}

export default UserForm

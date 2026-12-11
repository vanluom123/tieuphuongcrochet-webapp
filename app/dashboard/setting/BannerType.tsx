'use client'

import React, { memo, useCallback, useEffect, useState } from 'react'
import { Alert, Button, Divider, Form, Input, Modal, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'

import DataTable from '@/app/components/ui/admin-table/AdminTable'
import { BANNER_TYPES_DEFAULT } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { createUpdateBannerType, deleteBannerType } from '@/app/lib/services/settingService'

import type { CSSProperties } from 'react'
import type { DataType, IBannerType, TBannerType } from '@/app/lib/types'

import styles from './SettingPage.module.scss'

const BANNER_TYPE_SET = new Set<string>(BANNER_TYPES_DEFAULT)
const SPACE_FULL_WIDTH_STYLE: CSSProperties = { width: '100%' }
const PLUS_ICON = <PlusOutlined />

const validateBannerTypeName = (_rule: unknown, value: string): Promise<void> => {
  if (BANNER_TYPE_SET.has(value)) {
    return Promise.resolve()
  }
  return Promise.reject(new Error('Vui lòng nhập tên thuộc một trong các tên bên trên!'))
}

const BANNER_TYPE_NAME_RULES = [
  { required: true, message: 'Vui lòng nhập tên' },
  { validator: validateBannerTypeName },
]

const ALERT_DESCRIPTION = (
  <Space wrap>
    {BANNER_TYPES_DEFAULT.map((b, index) => (
      <React.Fragment key={b}>
        <span>{b}</span>
        {index < BANNER_TYPES_DEFAULT.length - 1 ? <Divider type="vertical" /> : null}
      </React.Fragment>
    ))}
  </Space>
)

interface ModalForm {
  open: boolean
  id: string | number
  name?: TBannerType
}

interface TypeBannerModalProps {
  openCUModal: ModalForm
  setOpenCUModal: (value: ModalForm) => void
  onRefresh: () => void
}

const CUTypeModal = ({ openCUModal, setOpenCUModal, onRefresh }: TypeBannerModalProps) => {
  const [form] = Form.useForm<IBannerType>()

  useEffect(() => {
    if (!openCUModal.open) return
    if (openCUModal.id) {
      form.setFieldsValue({
        name: openCUModal.name || '',
      })
    } else {
      form.resetFields()
    }
  }, [form, openCUModal.open, openCUModal.name, openCUModal.id])

  const onSubmit = useCallback(async () => {
    try {
      const values = await form.validateFields()
      const sendData = openCUModal.id ? { ...values, id: openCUModal.id } : values
      const res = await createUpdateBannerType(sendData)
      if (res.success) {
        notification.success({
          message: 'Success',
          description: 'Create banner type successfully',
        })
      } else {
        notification.error({
          message: 'Failed',
          description: 'An error occurred while creating the banner type',
        })
      }
      setOpenCUModal({ open: false, id: '' })
      form.resetFields()
      onRefresh()
    } catch {
      // Validation error; keep modal open
    }
  }, [form, onRefresh, openCUModal.id, setOpenCUModal])

  const onCancel = useCallback(() => {
    setOpenCUModal({ open: false, id: '', name: '' })
    form.resetFields()
  }, [form, setOpenCUModal])

  return (
    <Modal
      title={openCUModal.id ? 'Cập nhật loại banner' : 'Tạo loại banner mới'}
      open={openCUModal.open}
      onOk={onSubmit}
      onCancel={onCancel}
      okText="Lưu"
      cancelText="Hủy"
    >
      <Space direction="vertical" style={SPACE_FULL_WIDTH_STYLE}>
        <Alert
          showIcon
          message="Vui lòng nhập tên thuộc một trong các tên bên dưới!"
          type="warning"
          description={ALERT_DESCRIPTION}
        />
        <Form name="CUTypeForm" layout="vertical" form={form}>
          <Form.Item name="name" label="Tên loại banner" rules={BANNER_TYPE_NAME_RULES}>
            <Input placeholder="Nhập tên loại banner" />
          </Form.Item>
        </Form>
      </Space>
    </Modal>
  )
}

interface BannerTypeProps {
  bannerTypes: DataType[]
  onRefresh: () => void
  loading: boolean
}

const BannerType = ({ bannerTypes, onRefresh, loading }: BannerTypeProps) => {
  const [openCUModal, setOpenCUModal] = useState<ModalForm>({ open: false, id: '' })

  const onDeleteRecord = useCallback(
    async (id: string | number) => {
      const res = await deleteBannerType(String(id))
      if (res.success) {
        notification.success({
          message: 'Success',
          description: 'Delete banner type successfully',
        })
      } else {
        notification.error({
          message: 'Failed',
          description: 'An error occurred while deleting the banner type',
        })
      }
      onRefresh()
    },
    [onRefresh],
  )

  const onEditRecord = useCallback((id: string | number, values?: DataType) => {
    const candidate = values?.name ?? ''
    const nextName: TBannerType = BANNER_TYPE_SET.has(candidate) ? (candidate as TBannerType) : ''
    setOpenCUModal({ open: true, id, name: nextName })
  }, [])

  const handleOpenCreate = useCallback(() => {
    setOpenCUModal({ open: true, id: '' })
  }, [])

  return (
    <>
      <div>
        <div className={styles.toolbar}>
          <Button type="primary" icon={PLUS_ICON} onClick={handleOpenCreate}>
            Tạo loại banner
          </Button>
        </div>
        <DataTable<DataType>
          loading={loading}
          dataSource={bannerTypes}
          onDeleteRecord={onDeleteRecord}
          onEditRecord={onEditRecord}
        />
      </div>
      {openCUModal.open ? (
        <CUTypeModal
          openCUModal={openCUModal}
          setOpenCUModal={setOpenCUModal}
          onRefresh={onRefresh}
        />
      ) : null}
    </>
  )
}

export default memo(BannerType)

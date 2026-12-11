'use client'

import { memo, useCallback, useEffect, useMemo } from 'react'
import { Button, Col, ColorPicker, Form, Input, Row, Select, Switch, Typography } from 'antd'
import { PlusOutlined, SaveOutlined } from '@ant-design/icons'

import UploadFiles from '@/app/components/ui/file-upload'
import { notification } from '@/app/lib/notify'
import { uploadMultipleImagesToServer } from '@/app/lib/utils'

import { initialEdittingBanner } from './bannerForm.types'

import type { Banner, DataType, FileUpload } from '@/app/lib/types'
import type { EdittingBanner } from './bannerForm.types'

import styles from './SettingPage.module.scss'

export { initialEdittingBanner }
export type { EdittingBanner }

const { Item } = Form
const { Text } = Typography

const INITIAL_FORM_VALUES: BannerFormValues = {
  textColor: '#FFFFFF',
  active: true,
  bannerTypeId: '',
  bannerImage: [],
  title: '',
  content: '',
  url: '',
}
const BANNER_IMAGE_RULES = [{ required: true, message: 'Vui lòng tải lên hình ảnh banner' }]
const BANNER_TYPE_RULES = [{ required: true, message: 'Vui lòng chọn loại banner' }]
const BANNER_IMAGE_LABEL = (
  <>
    Hình ảnh banner <Text type="secondary">(tỷ lệ 16:9)</Text>
  </>
)
const SAVE_ICON = <SaveOutlined />
const PLUS_ICON = <PlusOutlined />

interface BannerFormValues {
  title?: string
  content?: string
  url?: string
  bannerTypeId: string
  bannerImage: FileUpload[]
  active?: boolean
  textColor?: string | { toHexString: () => string }
}

interface BannerItemProps {
  bannersList: Banner[]
  SetBannersList: (value: Banner[]) => void
  edittingBanner: EdittingBanner
  setEdittingBanner: (value: EdittingBanner) => void
  setIsUpdatedBList: (value: boolean) => void
  bannerTypes: DataType[]
  onClose?: () => void
}

const BannerForm = ({
  bannerTypes,
  bannersList,
  edittingBanner,
  setEdittingBanner,
  SetBannersList,
  setIsUpdatedBList,
  onClose,
}: BannerItemProps) => {
  const [form] = Form.useForm<BannerFormValues>()

  useEffect(() => {
    if (edittingBanner.isEditting) {
      const { banner, image } = edittingBanner
      form.setFieldsValue({
        title: banner.title,
        content: banner.content,
        url: banner.url,
        bannerTypeId: banner.bannerTypeId,
        bannerImage: image,
        active: banner.active,
        textColor: banner.textColor,
      })
    }
  }, [edittingBanner, form])

  const onAddBanner = useCallback(
    async (values: BannerFormValues) => {
      const { title, content, url, bannerImage, bannerTypeId, active, textColor } = values

      let fileContent = bannerImage[0]?.fileContent || bannerImage[0]?.url || ''
      let fileName = bannerImage[0]?.fileName || bannerImage[0]?.name || ''

      if (bannerImage[0]?.originFileObj) {
        try {
          const uploadedFiles = await uploadMultipleImagesToServer(bannerImage, 'banners')
          fileContent = uploadedFiles[0].fileContent
          fileName = uploadedFiles[0].fileName ?? uploadedFiles[0].name ?? ''
        } catch (error: unknown) {
          notification.error({
            message: 'Upload failed',
            description: error instanceof Error ? error.message : undefined,
          })
          return
        }
      }

      const banner: Banner = {
        title,
        content,
        url,
        bannerTypeId,
        active,
        textColor: typeof textColor === 'string' ? textColor : textColor?.toHexString(),
        fileContent,
        fileName,
      }

      const nextBanners = edittingBanner.isEditting
        ? bannersList.map((item, idx) => (idx === edittingBanner.index ? banner : item))
        : [...bannersList, banner]

      if (edittingBanner.isEditting) {
        setEdittingBanner(initialEdittingBanner)
      }

      setIsUpdatedBList(true)
      SetBannersList(nextBanners)
      if (!onClose) {
        form.resetFields()
      }
      onClose?.()
    },
    [
      SetBannersList,
      bannersList,
      edittingBanner.index,
      edittingBanner.isEditting,
      form,
      onClose,
      setEdittingBanner,
      setIsUpdatedBList,
    ],
  )

  const onCancel = useCallback(() => {
    if (edittingBanner.isEditting) {
      setEdittingBanner(initialEdittingBanner)
    }
    if (!onClose) {
      form.resetFields()
    }
    onClose?.()
  }, [edittingBanner.isEditting, form, onClose, setEdittingBanner])

  const handleBannerImageChange = useCallback(
    (files: FileUpload[]) => {
      form.setFieldsValue({ bannerImage: files })
    },
    [form],
  )

  const bannerTypeOptions = useMemo(
    () =>
      bannerTypes.map((bt) => ({
        label: bt.name,
        value: bt.key,
      })),
    [bannerTypes],
  )

  return (
    <Form
      name="bannerItemForm"
      layout="vertical"
      onFinish={onAddBanner}
      form={form}
      initialValues={INITIAL_FORM_VALUES}
    >
      <Row gutter={[20, 4]}>
        <Col xs={24} md={10}>
          <Item
            name="bannerImage"
            label={BANNER_IMAGE_LABEL}
            rules={BANNER_IMAGE_RULES}
            extra="Kích thước đề xuất: 1600×900px"
          >
            <UploadFiles
              files={edittingBanner.image}
              isMultiple={false}
              imgsNumber={1}
              onChangeFile={handleBannerImageChange}
              isShowDirectory={false}
            />
          </Item>
        </Col>
        <Col xs={12} md={7}>
          <Item name="active" label="Hiển thị" valuePropName="checked">
            <Switch />
          </Item>
        </Col>
        <Col xs={12} md={7}>
          <Item name="textColor" label="Màu chữ tiêu đề & nội dung">
            <ColorPicker showText />
          </Item>
        </Col>
      </Row>

      <Row gutter={[20, 4]}>
        <Col xs={24} md={12}>
          <Item name="bannerTypeId" label="Loại banner" rules={BANNER_TYPE_RULES}>
            <Select options={bannerTypeOptions} placeholder="Chọn loại banner" />
          </Item>
        </Col>
        <Col xs={24} md={12}>
          <Item name="title" label="Tiêu đề">
            <Input placeholder="Nhập tiêu đề" />
          </Item>
        </Col>
      </Row>

      <Row gutter={[20, 4]}>
        <Col xs={24} md={12}>
          <Item name="url" label="Đường dẫn">
            <Input placeholder="Nhập đường dẫn" />
          </Item>
        </Col>
        <Col xs={24} md={12}>
          <Item name="content" label="Nội dung">
            <Input placeholder="Nhập nội dung" />
          </Item>
        </Col>
      </Row>

      <div className={styles.formActions}>
        <Button onClick={onCancel}>Hủy</Button>
        <Button
          type="primary"
          htmlType="submit"
          icon={edittingBanner.isEditting ? SAVE_ICON : PLUS_ICON}
        >
          {edittingBanner.isEditting ? 'Cập nhật banner' : 'Thêm vào danh sách'}
        </Button>
      </div>
    </Form>
  )
}

export default memo(BannerForm)

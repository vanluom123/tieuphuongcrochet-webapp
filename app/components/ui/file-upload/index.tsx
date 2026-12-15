'use client'

import { memo, useEffect, useRef, useState } from 'react'
import Image from 'next/image'

import { UploadOutlined } from '@ant-design/icons'
import { Modal, Radio, Upload, message } from 'antd'
import ImgCrop from 'antd-img-crop'
import { useTranslations } from 'next-intl'

import { UPLOAD_MODES } from '@/app/lib/constants'
import { notification } from '@/app/lib/notify'
import { getBase64, uid } from '@/app/lib/utils'

import type { UploadFile, UploadProps } from 'antd'
import type { FileUpload, UploadMode } from '@/app/lib/types'

interface UploadFilesProps extends UploadProps {
  onChangeFile: (files: FileUpload[]) => void
  files?: FileUpload[]
  imgsNumber?: number
  isMultiple?: boolean
  isShowDirectory?: boolean
  defaultImageMode?: 'crop' | 'normal'
}

type CustomRequestOptions = Parameters<NonNullable<UploadProps['customRequest']>>[0]

const MAX_FILE_SIZE_MB = 5
const UPLOAD_MODES_WITH_DIR: readonly UploadMode[] = [
  UPLOAD_MODES.CROP,
  UPLOAD_MODES.NORMAL,
  UPLOAD_MODES.DIRECTORY,
]
const UPLOAD_MODES_NO_DIR: readonly UploadMode[] = [UPLOAD_MODES.CROP, UPLOAD_MODES.NORMAL]
const RADIO_WRAP_STYLE = { paddingBottom: '10px' } as const
const PREVIEW_IMAGE_STYLE = { width: '100%', height: 'auto' } as const
const UPLOAD_ICON = <UploadOutlined />

const UploadFiles = ({
  defaultImageMode = 'crop',
  onChangeFile,
  files,
  imgsNumber = 20,
  isMultiple = true,
  isShowDirectory = true,
}: UploadFilesProps) => {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState('')
  const [previewTitle, setPreviewTitle] = useState('')
  const [fileList, setFileList] = useState<FileUpload[]>(files ?? [])
  const [prevFiles, setPrevFiles] = useState<FileUpload[] | undefined>(files)
  const [imageMode, setImageMode] = useState<UploadMode>(defaultImageMode)
  const [modal, contextHolder] = Modal.useModal()
  const latestFilesRef = useRef<FileUpload[]>(fileList)
  const t = useTranslations('UploadFiles')

  if (files !== prevFiles) {
    setPrevFiles(files)
    if (files !== undefined) {
      setFileList(files)
    }
  }

  useEffect(() => {
    latestFilesRef.current = fileList
  }, [fileList])

  const handleCancel = (): void => setPreviewOpen(false)

  const handlePreview = async (file: UploadFile): Promise<void> => {
    if (!file.url && !file.preview && file.originFileObj) {
      file.preview = await getBase64(file.originFileObj as File)
    }

    const previewSrc = file.url || file.preview || ''
    setPreviewImage(previewSrc)
    setPreviewOpen(true)
    setPreviewTitle(file.name || previewSrc.substring(previewSrc.lastIndexOf('/') + 1))
  }

  const customUploadFiles = async ({ file, onError }: CustomRequestOptions): Promise<void> => {
    if (!(file instanceof File)) {
      return
    }

    const isUnderLimit = file.size / 1024 / 1024 < MAX_FILE_SIZE_MB
    if (!isUnderLimit) {
      onError?.(new Error(t('error_5mb')))
      notification.error({
        message: 'Error',
        description: t('error_5mb'),
      })
      return
    }

    const newFile: FileUpload = {
      uid: uid(),
      name: file.name,
      url: URL.createObjectURL(file),
      originFileObj: file as UploadFile['originFileObj'],
      fileContent: '',
    }

    const nextFileList = [...latestFilesRef.current, newFile]
    latestFilesRef.current = nextFileList
    setFileList(nextFileList)
    onChangeFile(nextFileList)
  }

  const handleDelete = (file: UploadFile): void => {
    modal.confirm({
      title: t('confirm_delete'),
      okText: t('confirm_yes'),
      cancelText: t('confirm_no'),
      async onOk() {
        const nextFileList = latestFilesRef.current.filter((item) =>
          file.uid ? item.uid !== file.uid : item.url !== file.url,
        )
        latestFilesRef.current = nextFileList
        setFileList(nextFileList)
        onChangeFile(nextFileList)
      },
    })
  }

  const handleBeforeUpload = (file: File): boolean => {
    const isUnderLimit = file.size / 1024 / 1024 < MAX_FILE_SIZE_MB
    if (!isUnderLimit) {
      message.error(t('error_5mb'))
    }
    return isUnderLimit
  }

  const uploadNode = (
    <Upload
      accept="image/png,image/jpeg,image/jpg,.pdf,.doc,.docx"
      customRequest={customUploadFiles}
      listType="picture-card"
      onPreview={handlePreview}
      onRemove={handleDelete}
      beforeUpload={handleBeforeUpload}
      fileList={fileList}
      directory={imageMode === UPLOAD_MODES.DIRECTORY}
      multiple={imageMode === UPLOAD_MODES.NORMAL ? isMultiple : false}
    >
      {fileList.length < imgsNumber ? (
        <span>
          {UPLOAD_ICON} {t('upload')}
        </span>
      ) : null}
    </Upload>
  )

  const uploadModes = isShowDirectory ? UPLOAD_MODES_WITH_DIR : UPLOAD_MODES_NO_DIR

  return (
    <>
      <div style={RADIO_WRAP_STYLE}>
        <Radio.Group value={imageMode} onChange={(e) => setImageMode(e.target.value as UploadMode)}>
          {uploadModes.map((type) => (
            <Radio key={type} value={type}>
              <span>{t(type)}</span>
            </Radio>
          ))}
        </Radio.Group>
      </div>
      {imageMode === UPLOAD_MODES.CROP ? (
        <ImgCrop rotationSlider cropShape="rect" showGrid aspectSlider showReset>
          {uploadNode}
        </ImgCrop>
      ) : (
        uploadNode
      )}
      {previewOpen ? (
        <Modal open title={previewTitle} footer={null} onCancel={handleCancel}>
          <Image
            alt="example"
            style={PREVIEW_IMAGE_STYLE}
            src={previewImage}
            width={800}
            height={600}
          />
        </Modal>
      ) : null}
      {contextHolder}
    </>
  )
}

export default memo(UploadFiles)

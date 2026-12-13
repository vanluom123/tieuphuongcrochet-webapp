import { CheckCircleOutlined, ClockCircleOutlined, SyncOutlined } from '@ant-design/icons'
import { Segmented } from 'antd'
import { useTranslations } from 'next-intl'

import { TRANSLATION_STATUS, TRANSLATION_STATUS_COLOR } from '@/app/lib/constants'
import { getStatusColor } from '@/app/lib/utils'

import type { ReactElement } from 'react'
import type { SegmentedValue } from 'antd/es/segmented'
import type { TranslationStatus, TTranslationStatus } from '@/app/lib/types'

import styles from './TranslationStatusTag.module.scss'

interface PatternStatusProps {
  options: readonly TranslationStatus[]
  defaultValue?: string
  size?: 'large' | 'middle' | 'small'
  onChange?: (value: SegmentedValue) => void
  className?: string
  value?: SegmentedValue
}

const statusClassNames = {
  default: undefined,
  processing: styles.processing,
  success: styles.success,
} satisfies Record<(typeof TRANSLATION_STATUS_COLOR)[TTranslationStatus], string | undefined>

export default function FreePatternStatus({
  size = 'large',
  defaultValue,
  options,
  onChange,
  className,
  value,
}: PatternStatusProps): ReactElement {
  const t = useTranslations('FreePattern')

  return (
    <Segmented
      size={size}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      className={className}
      options={options.map((item) => ({
        icon: getIconTag(item.value),
        label: t(`status.${item.label}`),
        value: item.value,
        className: statusClassNames[TRANSLATION_STATUS_COLOR[item.value]],
      }))}
    />
  )
}

export function getIconTag(status: TTranslationStatus): ReactElement {
  if (status === TRANSLATION_STATUS.SUCCESS) {
    return <CheckCircleOutlined color={getStatusColor(status)} />
  }

  return status === TRANSLATION_STATUS.PENDING ? <SyncOutlined /> : <ClockCircleOutlined />
}

'use client'

import { memo, useCallback } from 'react'

import { AppstoreOutlined, MenuOutlined } from '@ant-design/icons'
import { Button, Flex, Tooltip } from 'antd'
import { useTranslations } from 'next-intl'

import type { TDirection } from '@/app/lib/types'

import styles from './CatalogGrid.module.scss'

const ACTIVE_ICON_STYLE = { color: '#fc8282', fontSize: '24px' } as const
const INACTIVE_ICON_STYLE = { color: '#707070', fontSize: '24px' } as const

interface DirectionGroupProps {
  direction: TDirection
  setDirection: (direction: TDirection) => void
}

const DirectionGroup = ({ direction, setDirection }: DirectionGroupProps) => {
  const t = useTranslations('Btn')

  const handleHorizontal = useCallback(() => setDirection('horizontal'), [setDirection])
  const handleVertical = useCallback(() => setDirection('vertical'), [setDirection])

  return (
    <Flex align="center" className={styles.directionIcon}>
      <Tooltip color="#fc8282" title={t('btn_grid')}>
        <Button type="text" onClick={handleHorizontal}>
          <AppstoreOutlined
            style={direction === 'horizontal' ? ACTIVE_ICON_STYLE : INACTIVE_ICON_STYLE}
          />
        </Button>
      </Tooltip>
      <Tooltip color="#fc8282" title={t('btn_list')}>
        <Button type="text" onClick={handleVertical}>
          <MenuOutlined
            style={direction === 'vertical' ? ACTIVE_ICON_STYLE : INACTIVE_ICON_STYLE}
          />
        </Button>
      </Tooltip>
    </Flex>
  )
}

export default memo(DirectionGroup)

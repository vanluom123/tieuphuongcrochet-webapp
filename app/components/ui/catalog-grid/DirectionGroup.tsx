'use client'

import { memo, useCallback } from 'react'

import { AppstoreOutlined, MenuOutlined } from '@ant-design/icons'
import { Button, Flex } from 'antd'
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
      <Button
        type="text"
        aria-label={t('btn_grid')}
        aria-pressed={direction === 'horizontal'}
        onClick={handleHorizontal}
      >
        <AppstoreOutlined
          style={direction === 'horizontal' ? ACTIVE_ICON_STYLE : INACTIVE_ICON_STYLE}
        />
      </Button>
      <Button
        type="text"
        aria-label={t('btn_list')}
        aria-pressed={direction === 'vertical'}
        onClick={handleVertical}
      >
        <MenuOutlined
          style={direction === 'vertical' ? ACTIVE_ICON_STYLE : INACTIVE_ICON_STYLE}
        />
      </Button>
    </Flex>
  )
}

export default memo(DirectionGroup)

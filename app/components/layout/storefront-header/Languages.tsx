'use client'

import { memo, useCallback, useMemo, useState, useTransition } from 'react'

import { CaretDownOutlined } from '@ant-design/icons'
import { Button, Dropdown, Space } from 'antd'
import { useLocale } from 'use-intl'

import { LANGUAGES_LIST } from '@/app/lib/constants'
import { setUserLocale } from '@/app/lib/services/locale'

import type { Locale } from '@/i18n/config'

import styles from './StorefrontHeader.module.scss'

const LANGUAGE_LABEL_MAP = new Map<string, string>(
  LANGUAGES_LIST.map((item) => [item.key, item.label]),
)

const Languages = () => {
  const locale = useLocale()
  const [isOpenLang, setIsOpenLang] = useState(false)
  const [, startTransition] = useTransition()

  const switchLanguage = useCallback((lang: { key: string }) => {
    const newLocale = lang.key as Locale
    startTransition(() => {
      setUserLocale(newLocale)
    })
  }, [])

  const onOpenChange = useCallback((open: boolean) => {
    setIsOpenLang(open)
  }, [])

  const menuItems = useMemo(
    () => ({
      items: LANGUAGES_LIST,
      onClick: switchLanguage,
    }),
    [switchLanguage],
  )

  const currentLabel = LANGUAGE_LABEL_MAP.get(locale) ?? locale
  const caretClassName = isOpenLang
    ? `${styles.caretIcon} ${styles.caretIconOpen}`
    : styles.caretIcon

  return (
    <Dropdown menu={menuItems} onOpenChange={onOpenChange}>
      <Button type="text" className={styles.btnLang}>
        <Space>
          {currentLabel}
          <CaretDownOutlined className={caretClassName} />
        </Space>
      </Button>
    </Dropdown>
  )
}

export default memo(Languages)

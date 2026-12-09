import { useCallback, useMemo, useState, useTransition } from 'react'
import { Button, Dropdown, Space } from 'antd'
import { CaretDownOutlined } from '@ant-design/icons'
import { useLocale } from 'use-intl'

import { LANGUAGES_LIST } from '@/app/lib/constants'
import { setUserLocale } from '@/app/lib/services/locale'

import type { Locale } from '@/i18n/config'

import styles from './StorefrontHeader.module.scss'

const Languages = () => {
  const locale = useLocale()
  const [isOpenLang, setIsOpenLang] = useState(false)
  const [, startTransition] = useTransition()

  const getLabel = useCallback(
    (key: string) => {
      return LANGUAGES_LIST.find((l) => key === l?.key)?.label || locale
    },
    [locale],
  )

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

  const caretClassName = isOpenLang
    ? `${styles.caretIcon} ${styles.caretIconOpen}`
    : styles.caretIcon

  return (
    <Dropdown menu={menuItems} onOpenChange={onOpenChange}>
      <Button type="text" className={styles.btnLang}>
        <Space>
          {getLabel(locale)}
          <CaretDownOutlined className={caretClassName} />
        </Space>
      </Button>
    </Dropdown>
  )
}

export default Languages

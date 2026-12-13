'use client'

import { memo, useCallback } from 'react'

import { CloseOutlined } from '@ant-design/icons'
import { Button, Col, Drawer, Dropdown, Row } from 'antd'
import { useLocale, useTranslations } from 'next-intl'

import type { TabsItem } from '@/app/lib/types'

import styles from './CatalogGrid.module.scss'

const ROW_GUTTER: [number, number] = [10, 10]
const CLOSE_ICON = <CloseOutlined />

interface ItemSelected {
  key: string | number
  childKey: string | number
}

interface CategoryDrawerProps {
  items: TabsItem[]
  open: boolean
  setOpen: (open: boolean) => void
  itemSelected: ItemSelected
  onClickItem: (key: string | number, childKey?: string | number, index?: number) => void
}

const CategoryDrawer = ({
  open,
  setOpen,
  items,
  itemSelected,
  onClickItem,
}: CategoryDrawerProps) => {
  const t = useTranslations('CategoryMenu')
  const locale = useLocale()
  const isEn = locale === 'en'

  const getItemText = useCallback(
    (item: TabsItem): string => {
      if (isEn) {
        return item.nameEn || item.name || item.label
      }
      return item.name || item.nameEn || item.label
    },
    [isEn],
  )

  const handleClose = useCallback(() => {
    setOpen(false)
  }, [setOpen])

  const handleClickItem = useCallback(
    (key: string | number, childKey?: string | number, index?: number) => {
      onClickItem(key, childKey, index)
      handleClose()
    },
    [onClickItem, handleClose],
  )

  return (
    <Drawer
      closable
      title={t('title')}
      width="100%"
      height="100%"
      placement="top"
      open={open}
      onClose={handleClose}
      rootClassName={styles.categoryDrawerRoot}
      className={styles.categoryDrawer}
      extra={<Button shape="circle" type="text" icon={CLOSE_ICON} onClick={handleClose} />}
    >
      <Row gutter={ROW_GUTTER}>
        {items?.length > 0
          ? items.map((item, index) => {
              const menuItems =
                item.children?.map((child) => ({
                  key: child.key,
                  label: (
                    <a onClick={() => handleClickItem(item.key, child.key, index)}>
                      {getItemText(child)}
                    </a>
                  ),
                })) || []

              const isSelected = itemSelected.key === item.key

              return (
                <Col key={`${item.key}_index_${index}`} lg={6} md={8} xs={12}>
                  {item.children && item.children.length > 0 ? (
                    <Dropdown
                      overlayClassName={styles.categoryDropdown}
                      menu={{
                        items: menuItems,
                        selectable: true,
                        selectedKeys: [String(itemSelected.childKey || itemSelected.key)],
                      }}
                    >
                      <Button
                        onClick={() => handleClickItem(item.key, undefined, index)}
                        className={isSelected ? styles.active : undefined}
                      >
                        <span>{getItemText(item)}</span>
                      </Button>
                    </Dropdown>
                  ) : (
                    <Button
                      onClick={() => handleClickItem(item.key, undefined, index)}
                      type="default"
                      className={isSelected ? styles.active : undefined}
                    >
                      {getItemText(item)}
                    </Button>
                  )}
                </Col>
              )
            })
          : null}
      </Row>
    </Drawer>
  )
}

export default memo(CategoryDrawer)

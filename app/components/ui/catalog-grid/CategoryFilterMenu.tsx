'use client'

import { memo, useCallback, useRef, useState } from 'react'

import { DownOutlined } from '@ant-design/icons'
import { Button, Dropdown } from 'antd'
import { useLocale } from 'next-intl'

import { ALL_ITEM } from '@/app/lib/constants'

import CategoryDrawer from './CategoryDrawer'

import type { TabsItem } from '@/app/lib/types'

import styles from './CatalogGrid.module.scss'

interface CategoryMenuProps {
  items: TabsItem[]
  onClickMenu: (key: string | number) => void
}

interface ItemSelected {
  key: string | number
  childKey: string | number
}

const CategoryMenu = ({ items, onClickMenu }: CategoryMenuProps) => {
  const scrollContainerRef = useRef<HTMLUListElement>(null)
  const [itemSelected, setItemSelected] = useState<ItemSelected>({
    key: ALL_ITEM.key,
    childKey: '',
  })
  const [open, setOpen] = useState(false)
  const locale = useLocale()
  const isEn = locale === 'en'

  const scrollToItem = useCallback((element: HTMLElement) => {
    const container = scrollContainerRef.current
    if (!container) return

    const itemLeft = element.offsetLeft
    const containerWidth = container.clientWidth
    const itemWidth = element.offsetWidth
    const scrollPosition = itemLeft - containerWidth / 2 + itemWidth / 2

    container.scrollTo({
      left: Math.max(0, scrollPosition),
      behavior: 'smooth',
    })
  }, [])

  const handleClickItem = useCallback(
    (key: string | number, childKey?: string | number, element?: HTMLElement) => {
      setItemSelected({ key, childKey: childKey || '' })
      onClickMenu(childKey || key)

      if (element) {
        scrollToItem(element)
      }
    },
    [onClickMenu, scrollToItem],
  )

  const handleClickItemBtn = useCallback(
    (key: string | number, childKey?: string | number, index = -1) => {
      setItemSelected({ key, childKey: childKey || '' })
      onClickMenu(childKey || key)

      if (index > -1) {
        const element = scrollContainerRef.current?.children[index] as HTMLElement | undefined
        if (element) {
          scrollToItem(element)
        }
      }
    },
    [onClickMenu, scrollToItem],
  )

  const getItemLabel = useCallback(
    (item: TabsItem): string => {
      if (item.key === ALL_ITEM.key) {
        return isEn ? 'All' : 'Tất cả'
      }
      if (isEn) {
        return item.nameEn || item.name || item.label
      }
      return item.name || item.nameEn || item.label
    },
    [isEn],
  )

  return (
    <>
      <div className={styles.menuHorizionalWrapper}>
        <ul
          ref={scrollContainerRef}
          className={`${styles.tabsMenu} ${styles.menuHorizional} horizontal-scroll`}
        >
          {items.map((category, index) => {
            const isSelected = category.key === itemSelected.key

            if (category.children && category.children.length > 0) {
              const menuItems = category.children.map((child) => ({
                key: child.key,
                label: (
                  <a
                    onClick={(e) => {
                      e.stopPropagation()
                      handleClickItemBtn(category.key, child.key, index)
                    }}
                    className={styles.menuTitleContent}
                  >
                    {getItemLabel(child)}
                  </a>
                ),
              }))

              return (
                <li
                  key={category.key}
                  className={`${styles.menuSubmenu} ${isSelected ? styles.menuItemSelected : ''}`}
                  onClick={(e) => handleClickItem(category.key, undefined, e.currentTarget)}
                >
                  <Dropdown
                    overlayClassName={styles.categoryDropdown}
                    menu={{
                      items: menuItems,
                      selectable: true,
                      selectedKeys: [String(itemSelected.childKey || itemSelected.key)],
                    }}
                  >
                    <a>
                      <span className={styles.menuTitleContent}>{getItemLabel(category)}</span>
                    </a>
                  </Dropdown>
                </li>
              )
            }

            return (
              <li
                key={category.key}
                onClick={(e) => handleClickItem(category.key, undefined, e.currentTarget)}
                className={`${styles.menuItemOnlyChild} ${isSelected ? styles.menuItemSelected : ''}`}
              >
                <span className={styles.menuTitleContent}>{getItemLabel(category)}</span>
              </li>
            )
          })}
        </ul>
        <Button
          className={open ? styles.expanded : styles.collapsed}
          onClick={() => setOpen((prev) => !prev)}
          icon={<DownOutlined />}
        />
      </div>
      <CategoryDrawer
        items={items}
        itemSelected={itemSelected}
        onClickItem={handleClickItemBtn}
        open={open}
        setOpen={setOpen}
      />
    </>
  )
}

export default memo(CategoryMenu)

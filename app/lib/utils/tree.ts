import type { DataNode } from 'rc-tree-select/lib/interface'

import { TRANSLATION_STATUS_COLOR } from '../constants/validation'
import type { Category, DataType, TabsItem, TTranslationStatus } from '../types'

export const mapTreeData = (data: Category[]): DataNode[] =>
  data.map((item) => {
    const { children, ...rest } = item
    let newItem: DataNode = {
      name: rest.name,
      nameEn: rest.nameEn,
      key: rest.id,
      title: rest.name,
      value: rest.id as string | number,
    }
    if (children && children.length > 0) {
      newItem = {
        ...newItem,
        children: mapTreeData(children as Category[]),
      }
    }
    return newItem
  })

export const mapDataToSelectOption = (
  data: { name: string; id: string }[],
): { label: string; value: string }[] =>
  data.map((item) => ({
    label: item.name,
    value: item.id,
  }))

export const getStatusColor = (status: TTranslationStatus): string =>
  status ? TRANSLATION_STATUS_COLOR[status] : TRANSLATION_STATUS_COLOR.NONE

export const mapTabsData = (data: DataType[]): TabsItem[] =>
  data.map((item) => {
    const { children, name, key, icon, nameEn } = item

    let newTab: TabsItem = {
      label: name.toLowerCase(),
      key: key || 'N/A',
      icon,
      nameEn,
      name,
    }

    if (children && children.length > 0) {
      newTab = {
        ...newTab,
        children: mapTabsData(children as DataType[]),
      }
    }
    return newTab
  })

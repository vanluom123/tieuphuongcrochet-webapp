import type { DataNode } from 'rc-tree-select/lib/interface'

import { TRANSLATION_STATUS_COLOR } from '../constants/validation'
import type { Category, DataType, TabsItem, TTranslationStatus } from '../types'

export const mapTreeData = (data: Category[]): DataNode[] => {
  if (data.length === 0) return []
  return data.map(({ children, name, nameEn, id }) => {
    const node: DataNode = {
      name,
      nameEn,
      key: id,
      title: name,
      value: id as string | number,
    }
    if (children && children.length > 0) {
      node.children = mapTreeData(children as Category[])
    }
    return node
  })
}

export const mapDataToSelectOption = (
  data: { name: string; id: string }[],
): { label: string; value: string }[] =>
  data.map((item) => ({
    label: item.name,
    value: item.id,
  }))

export const getStatusColor = (status: TTranslationStatus): string =>
  status ? TRANSLATION_STATUS_COLOR[status] : TRANSLATION_STATUS_COLOR.NONE

export const mapTabsData = (data: DataType[]): TabsItem[] => {
  if (data.length === 0) return []
  return data.map(({ children, name, key, icon, nameEn }) => {
    const tab: TabsItem = {
      label: name.toLowerCase(),
      key: key || 'N/A',
      icon,
      nameEn,
      name,
    }
    if (children && children.length > 0) {
      tab.children = mapTabsData(children as DataType[])
    }
    return tab
  })
}

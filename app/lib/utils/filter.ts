import { sfEqual, sfLike, sfOr } from 'spring-filter-query-builder'

import { ALL_ITEM } from '../constants/routes'
import { FILTER_LOGIC, FILTER_OPERATION, TRANSLATION_STATUS } from '../constants/validation'
import type { Filter } from '../types/api'

export function filterByText(value: string, ...keys: string[]): Filter {
  if (!value) return {} as Filter
  return {
    filterLogic: FILTER_LOGIC.ANY,
    filterCriteria: keys.map((key) => ({
      key,
      operation: FILTER_OPERATION.LIKE,
      value,
    })),
  }
}

export const mapNameFilters = (filters: Filter[], name: string, obFilter: Filter): Filter[] => {
  const index = filters.findIndex((f) => f.name === name)
  const hasFilter = Boolean(obFilter && Object.keys(obFilter).length > 0)

  if (index === -1) {
    return hasFilter ? [...filters, { name, ...obFilter }] : [...filters]
  }

  if (!hasFilter) {
    return filters.filter((_, i) => i !== index)
  }

  const nextFilters = [...filters]
  nextFilters[index] = { name, ...obFilter }
  return nextFilters
}

export const combineFilters = ({
  status,
  search,
  isHome,
  searchFields = [],
}: {
  status?: string
  search?: string
  isHome?: string
  searchFields?: string[]
}): string => {
  const filterParts: string[] = []

  if (status && status !== TRANSLATION_STATUS.ALL) {
    filterParts.push(sfEqual('status', status).toString())
  }

  if (isHome !== undefined && isHome !== ALL_ITEM.key) {
    filterParts.push(sfEqual('isHome', isHome).toString())
  }

  if (search && searchFields.length > 0) {
    const searchFilterParts = searchFields.map((field) => sfLike(field, search))
    filterParts.push(sfOr(searchFilterParts).toString())
  }

  return filterParts.length > 0 ? filterParts.join(' and ') : ''
}

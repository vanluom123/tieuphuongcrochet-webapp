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
  let tempFilters: Filter[] = [...filters]
  const index = tempFilters.findIndex((f) => f.name === name)

  if (index > -1) {
    if (!obFilter || Object.keys(obFilter).length < 1) {
      tempFilters.splice(index, 1)
    } else {
      tempFilters[index] = {
        name,
        ...obFilter,
      }
    }
  } else {
    tempFilters = [
      ...tempFilters,
      {
        name,
        ...obFilter,
      },
    ]
  }

  return tempFilters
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

  if (search) {
    const searchFilterParts = searchFields.map((field) => sfLike(field, search))
    const searchFilter = sfOr(searchFilterParts).toString()
    filterParts.push(searchFilter)
  }

  return filterParts.length > 0 ? filterParts.join(' and ') : ''
}

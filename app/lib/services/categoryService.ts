import { cache } from 'react'

import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import { apiRequest } from '../api/httpClient'
import { mapTreeData } from '../utils/tree'

import type { DataNode } from 'rc-tree-select/lib/interface'
import type { Category, ResponseData } from '../types'

export const fetchCategories = cache(async (): Promise<DataNode[]> => {
  try {
    const res = await apiRequest<ResponseData<Category[]>>({
      endpoint: API_ROUTES.CATEGORIES,
      next: { revalidate: 0 },
    })
    return mapTreeData(res.data || [])
  } catch (error: unknown) {
    console.error('Error fetching categories:', error)
    return []
  }
})

export const createCategory = async (data: Category): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.CATEGORIES,
    method: 'POST',
    data,
  })

export const updateCategory = async (data: Category): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.CATEGORIES,
    method: 'PUT',
    data,
  })

export const deleteCategory = async (id: string): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.CATEGORIES}/${id}`,
    method: 'DELETE',
  })

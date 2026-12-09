import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import { apiRequest } from '../api/httpClient'
import type { BlogCategory, DataType, ResponseData } from '../types'

export type { BlogCategory }

export const fetchBlogCategories = async (
  next?: NextFetchRequestConfig,
): Promise<BlogCategory[]> => {
  try {
    const res = await apiRequest<ResponseData<BlogCategory[]>>({
      endpoint: API_ROUTES.BLOG_CATEGORIES,
      method: 'GET',
      next,
    })

    if (!res.success) {
      return []
    }

    return res.data || []
  } catch (error: unknown) {
    console.error('Error fetching blog categories:', error)
    return []
  }
}

export const createBlogCategory = async (data: {
  name: string
  nameEn?: string
}): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.BLOG_CATEGORIES,
    method: 'POST',
    data,
  })

export const updateBlogCategory = async (data: {
  id: string
  name: string
  nameEn?: string
}): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.BLOG_CATEGORIES,
    method: 'POST',
    data,
  })

export const deleteBlogCategory = async (id: string): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.BLOG_CATEGORIES}/${id}`,
    method: 'DELETE',
  })

export const mapBlogCategoriesToDataType = (categories: BlogCategory[]): DataType[] =>
  categories.map((cat) => ({
    key: cat.id,
    name: cat.name,
    nameEn: cat.nameEn,
  }))

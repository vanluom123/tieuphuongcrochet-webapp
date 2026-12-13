import { cache } from 'react'

import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import { apiRequest } from '../api/httpClient'
import { getAvatar } from '../utils/upload'

import type {
  DataType,
  FileUpload,
  ListParams,
  PageResponse,
  Product,
  ResponseData,
} from '../types'

interface ProductListItem extends Product {
  id: string
}

export const fetchProducts = async (
  params: ListParams,
  next?: NextFetchRequestConfig,
): Promise<{ data: DataType[]; totalRecords: number }> => {
  try {
    const res = await apiRequest<ResponseData<PageResponse<ProductListItem>>>({
      endpoint: API_ROUTES.PRODUCTS,
      method: 'GET',
      queryParams: {
        pageNo: params.pageNo.toString(),
        pageSize: params.pageSize.toString(),
        sortBy: params.sortBy ?? 'createdDate',
        sortDir: params.sortDir ?? 'desc',
        categoryId: params.categoryId,
        filter: params.filter,
      },
      next,
    })

    if (!res.success || !res.data?.contents) {
      return { data: [], totalRecords: 0 }
    }

    const newData: DataType[] = res.data.contents.map((item) => ({
      ...item,
      key: item.id,
      name: item.name,
      price: item.price,
      currency_code: item.currency_code,
      src: item.fileContent || getAvatar((item.images ?? []) as FileUpload[]),
    }))

    return {
      data: newData,
      totalRecords: res.data.totalElements || 0,
    }
  } catch (error: unknown) {
    console.error('Error fetching products:', error)
    return { data: [], totalRecords: 0 }
  }
}

export const fetchProductDetail = cache(
  async (id: string, revalidate?: number): Promise<Product> => {
    const res = await apiRequest<ResponseData<Product>>({
      endpoint: `${API_ROUTES.PRODUCTS}/${id}`,
      method: 'GET',
      next: { revalidate: revalidate || 0, tags: [`product-${id}`] },
    })

    if (!res.success || !res.data) {
      return {} as Product
    }

    return {
      ...res.data,
      src: getAvatar((res.data.images ?? []) as FileUpload[]),
      images: res.data.images?.map((f: FileUpload) => ({ ...f, url: f.fileContent })),
    }
  },
)

export const deleteProduct = async (id: string): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.PRODUCTS}/${id}`,
    method: 'DELETE',
  })

export const createUpdateProduct = async (data: Product): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.PRODUCTS,
    method: 'POST',
    data,
  })

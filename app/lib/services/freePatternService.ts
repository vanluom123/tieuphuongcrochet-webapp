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
  Pattern,
  ResponseData,
} from '../types'

interface PatternListItem extends Pattern {
  id: string
}

interface FreePatternList {
  data: DataType[]
  totalRecords: number
}

export const fetchFreePatterns = (
  params: ListParams,
  next?: NextFetchRequestConfig,
): Promise<FreePatternList> => requestFreePatterns(authApiRequest, params, next)

export const fetchPublicFreePatterns = (
  params: ListParams,
  next?: NextFetchRequestConfig,
): Promise<FreePatternList> => requestFreePatterns(apiRequest, params, next)

async function requestFreePatterns(
  request: typeof apiRequest,
  params: ListParams,
  next?: NextFetchRequestConfig,
): Promise<FreePatternList> {
  try {
    const res = await request<ResponseData<PageResponse<PatternListItem>>>({
      endpoint: API_ROUTES.FREE_PATTERNS,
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

    if (!res.data || !res.data.contents) {
      return { data: [], totalRecords: 0 }
    }

    const newData: DataType[] = res.data.contents.map((item) => ({
      ...item,
      key: item.id,
      src: item.fileContent || getAvatar((item.images ?? []) as FileUpload[]),
      in_collection: item.in_collection || false,
      likeCount: item.likeCount || 0,
      is_liked: item.is_liked || false,
      viewCount: item.viewCount || 0,
    }))

    return {
      data: newData,
      totalRecords: res.data.totalElements || 0,
    }
  } catch (error: unknown) {
    console.error('❌ Error fetching free patterns:', error)
    return { data: [], totalRecords: 0 }
  }
}

export const fetchFreePatternDetail = cache(
  async (id: string, revalidate?: number): Promise<Pattern> => {
    try {
      const res = await apiRequest<ResponseData<Pattern>>({
        endpoint: `${API_ROUTES.FREE_PATTERNS}/${id}`,
        method: 'GET',
        next: {
          revalidate: revalidate || 0,
          tags: [`free-pattern-${id}`],
        },
      })

      if (!res.data) {
        return {} as Pattern
      }

      return {
        ...res.data,
        src: getAvatar((res.data.images ?? []) as FileUpload[]) ?? '',
        files: res.data.files
          ? res.data.files.map((f: FileUpload) => ({ ...f, url: f.fileContent }))
          : [],
        images: res.data.images
          ? res.data.images.map((f: FileUpload) => ({ ...f, url: f.fileContent }))
          : [],
      }
    } catch (error: unknown) {
      console.error('Error fetching pattern details:', error)
      return {} as Pattern
    }
  },
)

export const createUpdateFreePattern = async (data: Pattern): Promise<ResponseData<unknown>> => {
  try {
    return await authApiRequest<ResponseData<unknown>>({
      endpoint: API_ROUTES.FREE_PATTERNS,
      method: 'POST',
      data,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'An unexpected error occurred)'
    return {
      code: 500,
      data: null,
      success: false,
      message,
      error: message,
    }
  }
}

export const deleteFreePattern = async (id: string): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.FREE_PATTERNS}/${id}`,
    method: 'DELETE',
  })

export const existInCollection = async (id: string): Promise<ResponseData<boolean>> =>
  authApiRequest<ResponseData<boolean>>({
    endpoint: `${API_ROUTES.FREE_PATTERNS}/${id}/exist`,
    method: 'GET',
  })

export const checkIsPatternLiked = async (id: string): Promise<ResponseData<boolean>> =>
  authApiRequest<ResponseData<boolean>>({
    endpoint: `${API_ROUTES.FREE_PATTERNS}/${id}/is-liked`,
    method: 'GET',
  })

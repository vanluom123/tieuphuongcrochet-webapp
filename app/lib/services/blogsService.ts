import { cache } from 'react'

import { sfEqual } from 'spring-filter-query-builder'

import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import { apiRequest } from '../api/httpClient'
import { ALL_ITEM } from '../constants/routes'
import { getAvatar } from '../utils/upload'

import type { DataType, FileUpload, ListParams, PageResponse, Post, ResponseData } from '../types'

interface BlogItem extends Post {
  id: string
}

const buildBlogFilter = (params: ListParams): string => {
  const filterParts: string[] = []

  if (params.filter) {
    filterParts.push(params.filter)
  }

  if (params.categoryId && params.categoryId !== ALL_ITEM.key) {
    filterParts.push(sfEqual('blogCategory.id', params.categoryId).toString())
  }

  return filterParts.length > 0 ? filterParts.join(' and ') : ''
}

const fetchPostDetailCached = cache(
  async (id: string, revalidate?: number | false, tagsKey?: string): Promise<Post> => {
    const next: NextFetchRequestConfig | undefined =
      revalidate !== undefined || tagsKey !== undefined
        ? {
            ...(revalidate !== undefined ? { revalidate } : {}),
            ...(tagsKey ? { tags: tagsKey.split('\0') } : {}),
          }
        : undefined

    const res = await apiRequest<ResponseData<Post>>({
      endpoint: `${API_ROUTES.BLOGS}/${id}`,
      method: 'GET',
      next,
    })

    if (!res.success || !res.data) {
      return {} as Post
    }

    return {
      ...res.data,
      src: getAvatar(res.data.files || []),
      files: res.data.files
        ? res.data.files.map((f: FileUpload) => ({ ...f, url: f.fileContent }))
        : [],
    }
  },
)

export const fetchBlogs = async (
  params: ListParams,
  next?: NextFetchRequestConfig,
): Promise<{
  data: DataType[]
  totalRecords: number
}> => {
  try {
    const res = await apiRequest<ResponseData<PageResponse<BlogItem>>>({
      endpoint: API_ROUTES.BLOGS,
      method: 'GET',
      queryParams: {
        pageNo: params.pageNo.toString(),
        pageSize: params.pageSize.toString(),
        sortBy: params.sortBy ?? 'createdDate',
        sortDir: params.sortDir ?? 'desc',
        filter: buildBlogFilter(params),
      },
      next,
    })

    if (!res.success || !res.data?.contents) {
      return { data: [], totalRecords: 0 }
    }

    const newData: DataType[] = res.data.contents.map((item) => ({
      ...item,
      key: item.id,
      name: item.title,
      src: item.fileContent || item.files?.[0]?.fileContent,
    }))

    return {
      data: newData,
      totalRecords: res.data.totalElements || 0,
    }
  } catch (error: unknown) {
    console.error('Error fetching blogs:', error)
    return { data: [], totalRecords: 0 }
  }
}

export const fetchPostDetail = async (id: string, next?: NextFetchRequestConfig): Promise<Post> =>
  fetchPostDetailCached(id, next?.revalidate, next?.tags?.join('\0'))

export const deletePost = async (id: string): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.BLOGS}/${id}`,
    method: 'DELETE',
  })

export const createUpdatePost = async (
  data: Post & { blogCategoryId?: string },
): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.BLOGS,
    method: 'POST',
    data,
  })

import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import { apiRequest } from '../api/httpClient'
import type { CommentData, PageResponse, ResponseData } from '../types'

export interface CreateUpdateCommentInput {
  id?: string
  blogPostId?: string
  productId?: string
  freePatternId?: string
  content: string
  parentId?: string
  mentionedUserId?: string
}

export const createUpdateComment = async (
  data: CreateUpdateCommentInput,
): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.COMMENTS,
    method: 'POST',
    data,
  })

export const fetchRootComments = async (
  id: string,
  type: string,
  pageNo = 0,
  pageSize = 10,
): Promise<PageResponse<CommentData>> => {
  const res = await apiRequest<ResponseData<PageResponse<CommentData>>>({
    endpoint: `${API_ROUTES.COMMENTS}/${type}/${id}/root`,
    method: 'GET',
    queryParams: {
      pageNo: pageNo.toString(),
      pageSize: pageSize.toString(),
    },
  })
  return res.data
}

export const fetchAllComments = async (
  id: string,
  type: string,
  pageNo = 0,
  pageSize = 10,
): Promise<PageResponse<CommentData>> => {
  const res = await apiRequest<ResponseData<PageResponse<CommentData>>>({
    endpoint: `${API_ROUTES.COMMENTS}/${type}/${id}`,
    method: 'GET',
    queryParams: {
      pageNo: pageNo.toString(),
      pageSize: pageSize.toString(),
    },
  })
  return res.data
}

export const fetchCommentReplies = async (commentId: string): Promise<CommentData[]> => {
  const res = await apiRequest<ResponseData<CommentData[]>>({
    endpoint: `${API_ROUTES.COMMENTS}/replies/${commentId}`,
    method: 'GET',
  })
  if (!res.success) {
    return []
  }
  return res.data
}

export const deleteComment = async (commentId: string): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.COMMENTS}/${commentId}`,
    method: 'DELETE',
  })

export const fetchRootCommentsCount = async (id: string, type: string): Promise<number> => {
  const res = await apiRequest<ResponseData<number>>({
    endpoint: `${API_ROUTES.COMMENTS}/${type}/${id}/root/count`,
    method: 'GET',
  })

  if (!res.success) {
    return 0
  }

  return res.data
}

export const fetchAllCommentsCount = async (id: string, type: string): Promise<number> => {
  const res = await apiRequest<ResponseData<number>>({
    endpoint: `${API_ROUTES.COMMENTS}/${type}/${id}/count`,
    method: 'GET',
  })

  if (!res.success) {
    return 0
  }

  return res.data
}

import type { UploadFile } from 'antd'

export interface Pagination {
  last: boolean
  pageNo: number
  pageSize: number
  totalElements: number
  totalPages: number
}

export interface ListResponse<T> {
  contents: T[]
  last: boolean
  pageNo: number
  pageSize: number
  totalElements: number
  totalPages: number
}

export interface ListParams {
  pageNo: number
  pageSize: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
  categoryId: string
  filter: string
}

export type ListQueryParams = ListParams

export const initialListParams: ListParams = {
  pageNo: 0,
  pageSize: Number(process.env.NEXT_PUBLIC_PAGE_SIZE),
  sortBy: 'createdDate',
  sortDir: 'desc',
  categoryId: '',
  filter: '',
}

export interface FileUpload extends UploadFile {
  fileContent: string
}

export interface FilterCriteria {
  key: string
  operation: string
  value: string | number | string[] | number[]
}

export interface Filter {
  name?: string
  filterLogic: string
  filterCriteria: FilterCriteria[]
}

export type UploadMode = 'directory' | 'crop' | 'normal'

export interface SearchParams {
  categoryId: string
  filter: string
}

export interface Paging {
  pageSize: number
  pageIndex: number
  currentIndex: number
}

export interface ResponseData<T> {
  code: number
  data: T
  success: boolean
  message: string
  error: string
}

export type ApiResponse<T> = ResponseData<T>

export interface IResponseList<T> {
  data: T[]
  totalRecords: number
}

export interface PageResponse<T> {
  contents: T[]
  pageNo: number
  pageSize: number
  totalElements: number
  totalPages: number
  last: boolean
}

export type PaginatedResponse<T> = PageResponse<T>

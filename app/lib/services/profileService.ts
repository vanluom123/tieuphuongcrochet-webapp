import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import type {
  Collection,
  DataType,
  FileUpload,
  IResponseList,
  ListParams,
  PageResponse,
  Pattern,
  ResponseData,
  User,
} from '../types'
import { getAvatar } from '../utils/upload'

interface CollectionPatternItem extends Pattern {
  id: string
}

export async function fetchFreePatternsByCollection(
  userId: string,
  collectionId: string,
  params: ListParams,
): Promise<{ data: DataType[]; totalRecords: number }> {
  const res = await authApiRequest<ResponseData<PageResponse<CollectionPatternItem>>>({
    endpoint: `${API_ROUTES.USERS}/${userId}/collections/${collectionId}/free-patterns`,
    method: 'GET',
    queryParams: {
      pageNo: params.pageNo.toString(),
      pageSize: params.pageSize.toString(),
      sortBy: params.sortBy ?? 'createdDate',
      sortDir: params.sortDir ?? 'desc',
    },
  })

  if (!res.data || !res.data.contents) {
    return { data: [], totalRecords: 0 }
  }

  const newData: DataType[] = res.data.contents.map((item) => ({
    ...item,
    key: item.id,
    src: item.fileContent || getAvatar((item.images ?? []) as FileUpload[]),
  }))

  return {
    data: newData,
    totalRecords: res.data.totalElements || 0,
  }
}

export async function fetchUserCollections(userId: string): Promise<Collection[]> {
  const response = await authApiRequest<ResponseData<Collection[]>>({
    endpoint: `${API_ROUTES.USERS}/${userId}/collections`,
    method: 'GET',
  })

  if (!response.success) {
    return []
  }

  return response.data
}

export async function fetchLikedFreePatterns(
  userId: string,
  params: ListParams,
): Promise<IResponseList<Pattern>> {
  const res = await authApiRequest<ResponseData<PageResponse<Pattern>>>({
    endpoint: `${API_ROUTES.USERS}/${userId}/liked-free-patterns`,
    method: 'GET',
    queryParams: {
      pageNo: params.pageNo.toString(),
      pageSize: params.pageSize.toString(),
      sortBy: params.sortBy ?? 'createdDate',
      sortDir: params.sortDir ?? 'desc',
    },
  })

  return {
    data: res.data.contents || [],
    totalRecords: res.data.totalElements || 0,
  }
}

export async function fetchUserPatterns(
  userId: string,
  params: ListParams,
): Promise<IResponseList<Pattern>> {
  const res = await authApiRequest<ResponseData<PageResponse<Pattern>>>({
    endpoint: `${API_ROUTES.USERS}/${userId}/free-pattern`,
    method: 'GET',
    queryParams: {
      pageNo: params.pageNo.toString(),
      pageSize: params.pageSize.toString(),
      sortBy: params.sortBy ?? 'createdDate',
      sortDir: params.sortDir ?? 'desc',
      filter: params.filter,
    },
  })

  return {
    data: res.data.contents || [],
    totalRecords: res.data.totalElements || 0,
  }
}

export async function deleteUserPattern(id: string): Promise<unknown> {
  const res = await authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.FREE_PATTERNS}/${id}`,
    method: 'DELETE',
  })
  return res.data
}

export async function fetchCollectionById(
  userId: string,
  collectionId: string,
): Promise<ResponseData<Collection>> {
  return authApiRequest<ResponseData<Collection>>({
    endpoint: `${API_ROUTES.USERS}/${userId}/collections/${collectionId}`,
    method: 'GET',
  })
}

export async function createCollection(name: string): Promise<ResponseData<Collection>> {
  return authApiRequest<ResponseData<Collection>>({
    endpoint: API_ROUTES.COLLECTIONS,
    method: 'POST',
    queryParams: { name },
  })
}

export async function updateCollection(
  id: string,
  name: string,
): Promise<ResponseData<Collection>> {
  return authApiRequest<ResponseData<Collection>>({
    endpoint: `${API_ROUTES.COLLECTIONS}/${id}`,
    method: 'PUT',
    queryParams: { name },
  })
}

export async function deleteCollection(id: string): Promise<ResponseData<unknown>> {
  return authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.COLLECTIONS}/${id}`,
    method: 'DELETE',
  })
}

export async function updateUserProfile(data: Partial<User>): Promise<User> {
  const res = await authApiRequest<ResponseData<User>>({
    endpoint: API_ROUTES.USER_PROFILE,
    method: 'PUT',
    data,
  })
  return res.data
}

export async function loadUserInfo(
  id = '',
): Promise<
  | Pick<
      User,
      | 'name'
      | 'imageUrl'
      | 'email'
      | 'phone'
      | 'birthDate'
      | 'gender'
      | 'backgroundImageUrl'
      | 'role'
    >
  | undefined
> {
  if (!id) {
    return undefined
  }
  const res = await authApiRequest<ResponseData<User>>({
    endpoint: API_ROUTES.USER_PROFILE,
    method: 'GET',
    queryParams: {
      userId: id,
    },
  })

  if (!res.success || !res.data) {
    return undefined
  }

  return {
    name: res.data.name,
    imageUrl: res.data.imageUrl,
    email: res.data.email,
    phone: res.data.phone,
    birthDate: res.data.birthDate,
    gender: res.data.gender,
    backgroundImageUrl: res.data.backgroundImageUrl,
    role: res.data.role,
  }
}

export async function changeUserPassword(data: {
  oldPassword: string
  newPassword: string
}): Promise<ResponseData<unknown>> {
  return authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.USER_CHANGE_PASSWORD,
    method: 'PUT',
    data,
  })
}

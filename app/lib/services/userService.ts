import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import type { ListParams, PageResponse, ResponseData, User } from '../types'

export async function fetchUsers(
  params: ListParams,
): Promise<{ data: User[]; totalRecords: number }> {
  try {
    const response = await authApiRequest<ResponseData<PageResponse<User>>>({
      endpoint: API_ROUTES.USERS,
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
      data: (response.data?.contents ?? []).map((item) => ({
        ...item,
        key: item.id,
      })),
      totalRecords: response.data?.totalElements || 0,
    }
  } catch (error: unknown) {
    console.error('Error fetching users:', error)
    return { data: [], totalRecords: 0 }
  }
}

export async function fetchUserDetail(id: string): Promise<User> {
  try {
    const response = await authApiRequest<ResponseData<User>>({
      endpoint: `${API_ROUTES.USERS}/${id}`,
      method: 'GET',
    })
    return response.data
  } catch (error: unknown) {
    console.error('Error fetching user detail:', error)
    return {} as User
  }
}

export async function updateUser(id: string, userData: User): Promise<User> {
  try {
    const response = await authApiRequest<ResponseData<User>>({
      endpoint: API_ROUTES.USERS,
      method: 'PUT',
      data: userData,
      queryParams: { id },
    })
    return response.data
  } catch (error: unknown) {
    console.error('Error updating user:', error)
    return {} as User
  }
}

export async function deleteUser(id: string): Promise<void> {
  try {
    await authApiRequest({
      endpoint: `${API_ROUTES.USERS}/${id}`,
      method: 'DELETE',
    })
  } catch (error: unknown) {
    console.error('Error deleting user:', error)
  }
}

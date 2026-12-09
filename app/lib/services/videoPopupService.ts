import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import { apiRequest } from '../api/httpClient'
import type { ResponseData, VideoPopup } from '../types'

export async function fetchActiveVideoPopups(): Promise<VideoPopup[]> {
  try {
    const res = await apiRequest<ResponseData<VideoPopup[]>>({
      endpoint: API_ROUTES.VIDEO_POPUP_LISTS,
    })
    return res?.success && Array.isArray(res.data) ? res.data : []
  } catch {
    return []
  }
}

export async function fetchVideoPopupsAdmin(): Promise<VideoPopup[]> {
  const res = await authApiRequest<ResponseData<VideoPopup[]>>({
    endpoint: `${API_ROUTES.VIDEO_POPUP_LISTS}/manage`,
  })
  if (!res?.success || !Array.isArray(res.data)) {
    throw new Error(res?.message || 'Could not load video popups')
  }
  return res.data
}

export async function createVideoPopup(data: Omit<VideoPopup, 'id'>): Promise<VideoPopup> {
  const res = await authApiRequest<ResponseData<VideoPopup>>({
    endpoint: API_ROUTES.VIDEO_POPUP_LISTS,
    method: 'POST',
    data,
  })
  if (!res?.success || !res?.data) {
    throw new Error(res?.message || 'Could not create video popup')
  }
  return res.data
}

export async function updateVideoPopup(
  id: string,
  data: Omit<VideoPopup, 'id'>,
): Promise<VideoPopup> {
  const res = await authApiRequest<ResponseData<VideoPopup>>({
    endpoint: `${API_ROUTES.VIDEO_POPUP_LISTS}/${id}`,
    method: 'PUT',
    data,
  })
  if (!res?.success || !res?.data) {
    throw new Error(res?.message || 'Could not update video popup')
  }
  return res.data
}

export async function deleteVideoPopup(id: string): Promise<void> {
  const res = await authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.VIDEO_POPUP_LISTS}/${id}`,
    method: 'DELETE',
  })
  if (!res?.success) {
    throw new Error(res?.message || 'Could not delete video popup')
  }
}

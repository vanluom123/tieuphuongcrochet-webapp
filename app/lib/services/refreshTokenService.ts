import { API_ROUTES } from '../api/endpoints'
import { apiRequest } from '../api/httpClient'
import type { ResponseData } from '../types'

interface RefreshTokenPayload {
  accessToken: string
  refreshToken?: string
}

export default async function refreshAccessToken(
  token: string,
): Promise<ResponseData<RefreshTokenPayload>> {
  return apiRequest<ResponseData<RefreshTokenPayload>>({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    endpoint: API_ROUTES.REFRESH_TOKEN,
    method: 'POST',
    data: { refreshToken: token },
    retry: 0,
  })
}

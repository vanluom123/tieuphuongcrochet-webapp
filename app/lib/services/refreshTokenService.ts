import { API_ROUTES } from '../api/endpoints'
import { apiRequest } from '../api/httpClient'

interface RefreshTokenPayload {
  accessToken: string
  refreshToken: string
}

export default async function refreshAccessToken(
  token: string,
): Promise<RefreshTokenPayload> {
  const response = await apiRequest<unknown>({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    endpoint: API_ROUTES.REFRESH_TOKEN,
    method: 'POST',
    data: { refreshToken: token },
    retry: 0,
  })
  if (
    typeof response !== 'object' || response === null ||
    !('success' in response) || response.success !== true ||
    !('data' in response) || typeof response.data !== 'object' || response.data === null
  ) {
    throw new Error('Invalid token refresh response')
  }

  const payload = response.data
  if (
    !('accessToken' in payload) || typeof payload.accessToken !== 'string' || !payload.accessToken ||
    !('refreshToken' in payload) || typeof payload.refreshToken !== 'string' || !payload.refreshToken
  ) {
    throw new Error('Missing tokens in refresh response')
  }

  return { accessToken: payload.accessToken, refreshToken: payload.refreshToken }
}

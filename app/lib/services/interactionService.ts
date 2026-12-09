import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'

export interface ToggleLikeResponse {
  success: boolean
  data: boolean
  message: string
}

export const toggleLike = async (targetId: string, targetType: string): Promise<boolean> => {
  try {
    const res = await authApiRequest<ToggleLikeResponse>({
      endpoint: `${API_ROUTES.INTERACTIONS}/like/toggle`,
      method: 'POST',
      queryParams: {
        targetId,
        targetType,
      },
    })

    return res.data
  } catch (error: unknown) {
    console.error('Error toggling like:', error)
    throw error
  }
}

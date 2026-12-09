import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import type { ResponseData } from '../types'

export const savePatternToCollection = async (
  patternId: string,
  collectionId: string,
): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.COLLECTIONS}/${collectionId}/add-pattern/${patternId}`,
    method: 'POST',
  })

export const removePatternFromCollection = async (
  patternId: string,
): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.COLLECTIONS}/remove-pattern/${patternId}`,
    method: 'DELETE',
  })

import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import type { Banner, DataType, IBannerType, ResponseData, Setting } from '../types'

interface BannerTypeRecord extends IBannerType {
  id: string
}

export const fetchBannerTypes = async (): Promise<DataType[]> => {
  const res = await authApiRequest<ResponseData<BannerTypeRecord[]>>({
    endpoint: API_ROUTES.BANNER_TYPES,
  })
  return (res.data ?? []).map(({ id, name, createdDate }) => ({
    id,
    name,
    key: id || '',
    createdDate,
  }))
}

export const fetchBanners = async (): Promise<Banner[]> => {
  const res = await authApiRequest<ResponseData<Banner[]>>({
    endpoint: API_ROUTES.BANNERS,
  })
  return (res.data ?? []).map((d) => ({
    ...d,
    bannerTypeId: d.bannerType?.id ? String(d.bannerType.id) : d.bannerTypeId,
  }))
}

export const createUpdateBanners = async (banners: Banner[]): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.BANNERS,
    method: 'POST',
    data: banners,
  })

export const deleteBannerType = async (id: string): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: `${API_ROUTES.BANNER_TYPES}/${id}`,
    method: 'DELETE',
  })

export const createUpdateBannerType = async (
  data: IBannerType,
): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.BANNER_TYPES,
    method: 'POST',
    data,
  })

export const fetchSettings = async (): Promise<Setting[]> => {
  const res = await authApiRequest<ResponseData<Setting[]>>({
    endpoint: API_ROUTES.SETTINGS,
  })
  return res.data
}

export const updateSetting = async (data: Setting): Promise<ResponseData<unknown>> =>
  authApiRequest<ResponseData<unknown>>({
    endpoint: API_ROUTES.SETTINGS,
    method: 'POST',
    data,
  })

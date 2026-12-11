import { cache } from 'react'

import { API_ROUTES } from '../api/endpoints'
import { apiRequest } from '../api/httpClient'
import { getAvatar } from '../utils/upload'

import type { HomeData, Pattern, Post, Product, ResponseData } from '../types'

export const fetchHomeData = cache(async (): Promise<HomeData> => {
  let res: ResponseData<HomeData>
  try {
    res = await apiRequest<ResponseData<HomeData>>({
      endpoint: API_ROUTES.HOMES,
      method: 'GET',
      next: {
        revalidate: 60,
        tags: ['home'],
      },
    })
  } catch {
    // Public landing data: degrade to empty instead of crashing the page
    return {} as HomeData
  }

  if (!res?.success || !res.data) {
    return {} as HomeData
  }

  const freePatterns: Pattern[] = (res.data.freePatterns ?? []).map((pt) => ({
    status: pt.status,
    id: pt.id,
    author: pt.author,
    name: pt.name,
    src: pt.fileContent || pt.images?.[0]?.fileContent || '',
    username: pt.username,
    userAvatar: pt.userAvatar,
    userId: pt.userId,
    likeCount: pt.likeCount || 0,
    is_liked: pt.is_liked || false,
    viewCount: pt.viewCount || 0,
  }))

  const products: Product[] = (res.data.products ?? []).map((prod) => ({
    id: prod.id,
    name: prod.name,
    price: prod.price,
    currency_code: prod.currency_code,
    src: prod.fileContent || prod.images?.[0]?.fileContent,
    category: prod.category,
  }))

  const blogs: Post[] = (res.data.blogs ?? []).map((bl) => ({
    id: bl.id,
    title: bl.title,
    content: '',
    createdDate: bl.createdDate,
    src: bl.fileContent || getAvatar(bl.files || []),
  }))

  return {
    freePatterns,
    products,
    blogs,
    banners: res.data.banners,
  }
})

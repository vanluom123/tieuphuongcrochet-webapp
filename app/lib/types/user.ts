import type { Collection } from './collection'
import type { Comment } from './comment'

export interface User {
  id?: number | string
  name?: string
  email: string
  imageUrl?: string
  provider?: string
  emailVerified?: boolean
  role?: string
  phone?: string
  birthDate?: string | null
  gender?: string
  backgroundImageUrl?: string
  collections?: Collection[]
  recentComments?: Comment[]
  password?: string
  createdDate?: string
  lastModifiedDate?: string
}

export interface PaymentOrderRequest {
  planType: 'MONTHLY' | 'YEARLY'
  returnUrl: string
  cancelUrl: string
}

export interface PaymentOrderResponse {
  orderId: string
  approveUrl: string
}

export interface CapturePaymentRequest {
  orderId: string
}

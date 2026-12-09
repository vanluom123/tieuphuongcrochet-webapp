import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import type { CapturePaymentRequest, PaymentOrderRequest, PaymentOrderResponse } from '../types'

export const paymentService = {
  createPayment: async (data: PaymentOrderRequest): Promise<PaymentOrderResponse> =>
    authApiRequest<PaymentOrderResponse>({
      endpoint: API_ROUTES.PAYMENTS_CREATE,
      method: 'POST',
      data: {
        paymentMethod: 'PAYPAL',
        ...data,
      },
    }),

  capturePayment: async (
    data: CapturePaymentRequest,
  ): Promise<{ status: string; message: string }> =>
    authApiRequest<{ status: string; message: string }>({
      endpoint: API_ROUTES.PAYMENTS_CAPTURE,
      method: 'POST',
      data,
    }),

  getPrices: async (): Promise<{ MONTHLY: number; YEARLY: number }> =>
    authApiRequest<{ MONTHLY: number; YEARLY: number }>({
      endpoint: API_ROUTES.PAYMENTS_PRICES,
      method: 'GET',
    }),
}

import { API_ROUTES } from '../api/endpoints'
import { ApiError, apiRequest } from '../api/httpClient'
import type { User } from '../types'

export interface AuthResult {
  status: boolean
  statusCode?: number
  data?: { message?: string; [key: string]: unknown }
}

function toAuthResult(error: unknown): AuthResult {
  if (error instanceof ApiError) {
    const data =
      typeof error.data === 'object' && error.data !== null
        ? (error.data as { message?: string; [key: string]: unknown })
        : { message: error.message }
    return {
      status: false,
      statusCode: error.statusCode,
      data,
    }
  }
  return { status: false, statusCode: 500, data: { message: 'Network error' } }
}

export const registerService = async (data: User): Promise<AuthResult> => {
  try {
    await apiRequest({
      endpoint: API_ROUTES.SIGNUP,
      method: 'POST',
      data,
    })
    return { status: true }
  } catch (error: unknown) {
    return toAuthResult(error)
  }
}

export const passwordResetRequest = async (email: string): Promise<AuthResult> => {
  try {
    const res = await apiRequest<{ message?: string; [key: string]: unknown }>({
      endpoint: API_ROUTES.RESET_PASSWORD,
      method: 'GET',
      queryParams: { email },
      retry: 0,
    })
    return { status: true, data: res }
  } catch (error: unknown) {
    return toAuthResult(error)
  }
}

export const resetPassword = async (token: string, newPassword: string): Promise<AuthResult> => {
  try {
    const res = await apiRequest<{ message?: string; [key: string]: unknown }>({
      endpoint: API_ROUTES.RESET_PASSWORD_SUBMIT,
      method: 'POST',
      queryParams: { passwordResetToken: token },
      data: { newPassword },
    })
    return { status: true, data: res }
  } catch (error: unknown) {
    return toAuthResult(error)
  }
}

export const resendVerificationEmail = async (email: string): Promise<AuthResult> => {
  try {
    const res = await apiRequest<{ message?: string; [key: string]: unknown }>({
      endpoint: API_ROUTES.RESEND_VERIFICATION,
      method: 'GET',
      queryParams: { email: email.trim().toLowerCase() },
      retry: 0,
    })
    return { status: true, data: res }
  } catch (error: unknown) {
    return toAuthResult(error)
  }
}

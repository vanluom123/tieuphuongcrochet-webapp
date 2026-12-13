import { authApiRequest } from '../api/authHttpClient'
import { API_ROUTES } from '../api/endpoints'
import type { Notification, NotificationPage, ResponseData } from '../types'

export type { Notification, NotificationPage }

export const notificationService = {
  async getNotifications(page = 0, size = 10): Promise<NotificationPage> {
    const res = await authApiRequest<ResponseData<NotificationPage>>({
      endpoint: `${API_ROUTES.NOTIFICATIONS}/me`,
      method: 'GET',
      queryParams: {
        page: page.toString(),
        size: size.toString(),
      },
    })
    return res.data
  },

  async getUnreadCount(): Promise<number> {
    const res = await authApiRequest<ResponseData<number>>({
      endpoint: `${API_ROUTES.NOTIFICATIONS}/unread/count`,
      method: 'GET',
    })
    return res.data
  },

  async markAsRead(notificationId: string): Promise<Notification> {
    const res = await authApiRequest<ResponseData<Notification>>({
      endpoint: `${API_ROUTES.NOTIFICATIONS}/${notificationId}/read`,
      method: 'PUT',
    })
    return res.data
  },

  async markAllAsRead(): Promise<void> {
    const res = await authApiRequest<ResponseData<void>>({
      endpoint: `${API_ROUTES.NOTIFICATIONS}/read-all`,
      method: 'PUT',
    })
    return res.data
  },

  async deleteNotification(notificationId: string): Promise<void> {
    const res = await authApiRequest<ResponseData<void>>({
      endpoint: `${API_ROUTES.NOTIFICATIONS}/${notificationId}`,
      method: 'DELETE',
    })
    return res.data
  },

  async deleteAllNotifications(): Promise<void> {
    const res = await authApiRequest<ResponseData<void>>({
      endpoint: `${API_ROUTES.NOTIFICATIONS}/all`,
      method: 'DELETE',
    })
    return res.data
  },
}

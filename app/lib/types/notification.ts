export interface Notification {
  id: string
  title: string
  message: string
  link: string
  read: boolean
  createdAt: string
  notificationType: string
  senderName?: string
  senderImageUrl?: string
}

export interface NotificationPage {
  contents: Notification[]
  totalElements: number
  totalPages: number
  pageSize: number
  pageNo: number
  last: boolean
}

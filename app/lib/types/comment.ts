export interface Comment {
  id: string
  content: string
  createdDate: string
}

export interface CommentData {
  id: string
  content: string
  createdDate: string
  userId: string
  username: string
  userAvatar?: string | null
  parentId?: string | null
  replies: CommentData[]
  replyCount: number
  mentionedUserId?: string
  mentionedUsername?: string
}

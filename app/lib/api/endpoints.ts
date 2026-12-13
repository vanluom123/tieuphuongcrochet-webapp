export const API_ROUTES = {
  // Auth routes
  LOGIN: '/api/v1/auth/login',
  SIGNUP: '/api/v1/auth/signup',
  LOGOUT: '/api/v1/auth/logout',
  RESET_PASSWORD: '/api/v1/auth/password-reset-request',
  RESET_PASSWORD_SUBMIT: '/api/v1/auth/reset-password',
  CONFIRM: '/api/v1/auth/confirm',
  RESEND_VERIFICATION: '/api/v1/auth/resend-verification-email',
  REFRESH_TOKEN: '/api/v1/auth/refresh-token',

  // User routes
  USERS: '/api/v1/users',
  USER_PROFILE: '/api/v1/user-profile',
  USER_CHANGE_PASSWORD: '/api/v1/user-profile/change-password',
  USER_COLLECTIONS: '/api/v1/users/{userId}/collections',
  USER_FREE_PATTERNS: '/api/v1/users/{userId}/free-pattern',
  USER_LIKED_FREE_PATTERNS: '/api/v1/users/{userId}/liked-free-patterns',

  // Pattern routes
  PATTERNS: '/api/v1/patterns',
  PATTERN_IDS: '/api/v1/patterns/ids',

  // Free pattern routes
  FREE_PATTERNS: '/api/v1/free-pattern',

  // Product routes
  PRODUCTS: '/api/v1/products',

  // Blog routes
  BLOGS: '/api/v1/blogs',

  // Category routes
  CATEGORIES: '/api/v1/categories',

  // Blog category routes
  BLOG_CATEGORIES: '/api/v1/blog-categories',

  // Collection routes
  COLLECTIONS: '/api/v1/collections',

  // Banner routes
  BANNERS: '/api/v1/banners',
  BANNER_TYPES: '/api/v1/banner-types',
  VIDEO_POPUP_LISTS: '/api/v1/video-popup-lists',

  // Settings
  SETTINGS: '/api/v1/settings',

  // Home routes
  HOMES: '/api/v1/homes',

  // Comment
  COMMENTS: '/api/v1/comments',

  // Notification
  NOTIFICATIONS: '/api/v1/notifications',

  // Interaction
  INTERACTIONS: '/api/v1/interactions',

  // Cloudflare R2
  R2_PRESIGNED: '/api/r2-presigned',

  // Payments
  PAYMENTS_CREATE: '/api/v1/payments/create',
  PAYMENTS_CAPTURE: '/api/v1/payments/capture',
  PAYMENTS_PRICES: '/api/v1/payments/prices',
} as const

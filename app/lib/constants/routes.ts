import shopee from '@/public/shope.jpg'

import type { ListParams } from '../types/api'
import type { TBannerType } from '../types/setting'

export const ROUTE_PATH = {
  HOME: '/',
  SHOP: '/shop',
  FREEPATTERNS: '/free-patterns',
  BLOG: '/blogs',
  ABOUT: '/about',
  CONTACT: '/contact',
  LOGIN: '/login',
  LOGOUT: '/logout',
  DASHBOARD: '/dashboard',
  REGISTER: '/register',
  ERROR: '/error',
  DASHBOARD_FREE_PATTERNS: '/dashboard/free-patterns',
  DASHBOARD_PRODUCTS: '/dashboard/products',
  DASHBOARD_USERS: '/dashboard/users',
  DASHBOARD_SETTING: '/dashboard/setting',
  DASHBOARD_POSTS: '/dashboard/blogs',
  DASHBOARD_CATEGORY: '/dashboard/categories',
  CREATE: 'create',
  DETAIL: 'detail',
  SITEMAP: 'sitemap',
  PROFILE: '/profile',
  COLLECTIONS: '/collections',
  NOTIFICATIONS: '/notifications',
  PREMIUM_CAPTURE: '/premium/capture',
  RESEND_VERIFICATION: '/resend-verification',
} as const

export const SOCIAL_LINKS = {
  FACEBOOK: 'https://www.facebook.com/tieuconuong.tiemlen/',
  SHOPEE: 'https://shopee.vn/littlegirl.crochet',
  INSTAGRAM: 'https://www.instagram.com/little_girl.crochet/',
  TIKTOK: 'https://www.tiktok.com/@xiao.fang_96',
  YOUTUBE: 'https://www.youtube.com/@littlegirl.crochet',
} as const

export const MENU_NAV = [
  { path: ROUTE_PATH.HOME, name: 'home' },
  { path: ROUTE_PATH.SHOP, name: 'shop' },
  { path: ROUTE_PATH.FREEPATTERNS, name: 'freePattern' },
  { path: ROUTE_PATH.BLOG, name: 'blog' },
  { path: ROUTE_PATH.ABOUT, name: 'about' },
  { path: ROUTE_PATH.CONTACT, name: 'contact' },
] as const

// Set the breadcrumb key following BannerType
export const BREADCRUMB: { path: string; name: string; key: TBannerType }[] = [
  { path: ROUTE_PATH.HOME, name: 'home', key: 'Home' },
  { path: ROUTE_PATH.SHOP, name: 'shop', key: 'Shop' },
  { path: ROUTE_PATH.FREEPATTERNS, name: 'freePattern', key: 'Free pattern' },
  { path: ROUTE_PATH.BLOG, name: 'blog', key: 'Blog' },
  { path: ROUTE_PATH.ABOUT, name: 'about', key: 'About' },
  { path: ROUTE_PATH.CONTACT, name: 'contact', key: 'Contact' },
  { path: ROUTE_PATH.DETAIL, name: 'detail', key: '' },
  { path: ROUTE_PATH.CREATE, name: 'create', key: '' },
]

export const ALL_ITEM = {
  label: 'tab.all',
  key: 'all',
} as const

export const SOCIALS = [
  {
    social: 'Shopee',
    src: shopee,
    url: SOCIAL_LINKS.SHOPEE,
    textColor: '#fa5330',
  },
  { social: 'Facebook', textColor: '#0866ff' },
  {
    social: 'Instagram',
    textColor: '#e42a81',
    url: SOCIAL_LINKS.INSTAGRAM,
  },
  { social: 'Tiktok', url: SOCIAL_LINKS.TIKTOK },
]

export const FOOTER_LINK = [
  { name: 'home', path: ROUTE_PATH.HOME },
  { name: 'shop', path: ROUTE_PATH.SHOP },
  { name: 'freePattern', path: ROUTE_PATH.FREEPATTERNS },
  { name: 'blog', path: ROUTE_PATH.BLOG },
  { name: 'about', path: ROUTE_PATH.ABOUT },
  { name: 'contact', path: ROUTE_PATH.CONTACT },
] as const

export const PARAMS_FOR_SITEMAP: ListParams = {
  pageNo: 0,
  pageSize: parseInt(process.env.NEXT_PUBLIC_RECORDS_PER_SITEMAP || '300', 10),
  sortBy: 'createdDate',
  sortDir: 'desc',
  categoryId: '',
  filter: '',
}

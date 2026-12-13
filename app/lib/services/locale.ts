'use server'

import { cookies } from 'next/headers'

import { defaultLocale, type Locale } from '@/i18n/config'

const COOKIE_NAME = 'NEXT_CROCHET_LOCALE'

export async function getUserLocale(): Promise<string> {
  const cookieStore = await cookies()
  return cookieStore.get(COOKIE_NAME)?.value || defaultLocale
}

export async function setUserLocale(locale: Locale): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, locale)
}

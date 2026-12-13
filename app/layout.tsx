import dynamic from 'next/dynamic'
import { Playfair_Display, Rubik } from 'next/font/google'

import { AntdRegistry } from '@ant-design/nextjs-registry'
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages, getTranslations } from 'next-intl/server'

import { ThemeProvider } from '@/app/components/layout/theme-provider'

import { AuthModalProvider } from './context/AuthModalProvider'
import AuthProvider from './context/AuthProvider'

import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import './globals.scss'

const GoogleTag = dynamic(() => import('@/app/components/layout/analytics/GoogleTag'))

const rubik = Rubik({
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  variable: '--font-rubik',
  display: 'swap',
  adjustFontFallback: false,
})

const playfairDisplay = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  weight: '400',
  variable: '--font-playfair',
  display: 'swap',
  adjustFontFallback: false,
})

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('App')

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'https://www.tieuphuongcrochet.com'),
    title: {
      template: `%s | ${t('title')}`,
      default: t('title'),
    },
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      type: 'website',
      locale: 'vi_VN',
      siteName: t('title'),
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_URL}/opengraph-image.jpg`,
          width: 1200,
          height: 630,
          alt: t('title'),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_URL}/opengraph-image.jpg`,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: '/favicon.ico',
      apple: '/opengraph-image.jpg',
    },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode
}>): Promise<ReactNode> {
  const [locale, messages] = await Promise.all([getLocale(), getMessages()])

  return (
    <html lang={locale} className={`${rubik.variable} ${playfairDisplay.variable}`}>
      <body>
        <AuthProvider>
          <GoogleTag />
          <NextIntlClientProvider locale={locale} messages={messages}>
            <AntdRegistry>
              <ThemeProvider>
                <AuthModalProvider>{children}</AuthModalProvider>
              </ThemeProvider>
            </AntdRegistry>
          </NextIntlClientProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
